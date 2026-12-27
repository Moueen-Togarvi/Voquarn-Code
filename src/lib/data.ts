import { portfolioAnswer, publicServices, startingPrice } from "./discovery";
import { cache } from "react";
import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { PHASE_PRODUCTION_BUILD } from "next/constants";
import { db } from "@/db";
import {
  services,
  subServices,
  portfolioItems,
  teamMembers,
  testimonials,
  faqItems,
  pricingPlans,
  siteSettings,
  jobOpenings,
  stats,
  clientLogos,
} from "@/db/schema";
import { desc, asc } from "drizzle-orm";
import { site as staticSite, services as previewServices, faqItems as previewFaqItems, pricingPlans as previewPricingPlans } from "@/lib/site-data";
import { previewPortfolioItems, previewTeamMembers, previewTestimonials, previewJobOpenings, previewStats, previewClientLogos } from "@/lib/preview-data";
import type { Service, PortfolioItem, TeamMember, Testimonial, FaqItem, PricingPlan, JobOpening, Stat, ClientLogo } from "@/lib/site-data";
import { getMarkdownBlogPost, getMarkdownBlogPosts } from "@/lib/markdown-blogs";

// Local preview keeps public pages viewable when the CMS is unavailable.
// It is explicitly opt-in and never runs in production.
export const localPreview = process.env.NODE_ENV === "development" && process.env.VOQUARN_LOCAL_PREVIEW === "1";

// Markdown files are the source of truth for blog content. The remaining CMS
// content below stays database-backed in production. Local preview uses
// explicitly labeled examples so pages can be reviewed without the CMS.
//
// Neon's free-tier compute suspends after a few minutes of inactivity, so the
// first query after idle has to wait for it to wake up — this has measured
// 4+ seconds on this project, not a quick blip. withRetry backs off
// exponentially (500ms, 1s, 2s) so a cold start survives instead of failing
// three times in under a second. Only after retries are exhausted do we log
// and propagate the error, preserving the distinction between a real empty
// table and unavailable content. An exceeded quota (HTTP 402) cannot recover
// within seconds, so it is not retried.
function isQuotaExceeded(error: unknown): boolean {
  for (let current = error; current instanceof Error; current = current.cause) {
    if (current.message.includes("HTTP status 402")) return true;
  }
  return false;
}

async function withRetry<T>(fn: () => Promise<T>, retries = 3, baseDelayMs = 500): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (isQuotaExceeded(error)) break;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, baseDelayMs * 2 ** attempt));
      }
    }
  }
  throw lastError;
}

// Cache tags for the CMS reads below. Admin writes call revalidateTag with
// these so an edit shows up right away instead of waiting out the hourly window.
export const SITE_SETTINGS_CACHE_TAG = "site-settings";
export const TESTIMONIALS_CACHE_TAG = "testimonials";
export const SERVICES_CACHE_TAG = "services";
export const PORTFOLIO_CACHE_TAG = "portfolio";
export const TEAM_CACHE_TAG = "team";
export const FAQ_CACHE_TAG = "faq";
export const PRICING_CACHE_TAG = "pricing";
export const JOB_OPENINGS_CACHE_TAG = "job-openings";
export const STATS_CACHE_TAG = "stats";
export const CLIENT_LOGOS_CACHE_TAG = "client-logos";

// Every page shares one Next data cache entry per table, so regenerating many
// pages costs one Neon query per table per hour rather than one per page.
// Failed queries throw, so they are never cached, and an expired entry keeps
// being served while the database is unavailable.
//
// If there is no cached copy during `next build`, connection() takes the page
// out of prerendering and leaves it to be rendered on request. The build then
// succeeds without baking an empty page into the deployment.
function cachedRead<T>(tag: string, load: () => Promise<T>): () => Promise<T> {
  const read = unstable_cache(() => withRetry(load), [tag], { tags: [tag], revalidate: 3600 });
  return async () => {
    try {
      return await read();
    } catch (error) {
      console.error(`CMS read failed (${tag}):`, error);
      if (process.env.NEXT_PHASE === PHASE_PRODUCTION_BUILD) await connection();
      throw error;
    }
  };
}

// For pages that are still useful without this content. The fallback is only
// ever used in a page rendered for a single request: while prerendering or
// regenerating a cached page connection() throws instead, so an incomplete
// page is never stored and the last complete one stays live.
export async function orDuringOutage<T>(read: Promise<T>, fallback: T): Promise<T> {
  try {
    return await read;
  } catch {
    await connection();
    return fallback;
  }
}

// For generateStaticParams: with the database unavailable, prerender nothing
// and let each path render on its first visit.
export async function staticParamsOrNone<T>(load: () => Promise<T[]>): Promise<T[]> {
  try {
    return await load();
  } catch {
    console.warn("Database unavailable: these paths will render on first visit instead of at build time.");
    return [];
  }
}

// Every database getter below is wrapped in React's cache() so multiple calls to the
// same function within one request (e.g. the root layout and the page it
// wraps both needing site settings) hit the database once, not twice. Without
// this, every page load paid for duplicate round-trips on top of each other
// — the exact kind of overhead that hurts most on high-latency connections.

// ── Blog Posts (content/blogs/*.md) ──
export const getBlogPosts = getMarkdownBlogPosts;
export const getBlogPost = getMarkdownBlogPost;

// ── Services ──
const loadServices = cachedRead(SERVICES_CACHE_TAG, async (): Promise<Service[]> => {
  const allServices = await db.select().from(services).orderBy(desc(services.createdAt));
  if (allServices.length === 0) return [];
  const allSubs = await db.select().from(subServices).orderBy(asc(subServices.order));
  return allServices.map((s) => ({
    id: s.slug,
    title: s.title,
    description: s.description,
    deliverables: (s.deliverables as string[]) || [],
    subServices: allSubs.filter((ss) => ss.serviceId === s.id).map((ss) => ({
      id: ss.slug || ss.name.toLowerCase().replace(/\s+/g, "-"),
      name: ss.name,
      description: ss.description || "",
      // Suppress the inconsistent legacy pair until the CMS price is corrected.
      pricePkr: ss.name === "SaaS App" && ss.pricePkr === 30 && ss.priceUsd === 110 ? 0 : ss.pricePkr ?? 0,
      priceUsd: ss.priceUsd ?? 0,
      features: (ss.features as string[]) || [],
    })),
  }));
});

export const getServices = cache(async () => publicServices(localPreview ? previewServices : await loadServices()));

export const getService = cache(async (slug: string): Promise<Service | undefined> => {
  return (await getServices()).find((service) => service.id === slug);
});

// ── Portfolio ──
const loadPortfolioItems = cachedRead(PORTFOLIO_CACHE_TAG, async (): Promise<PortfolioItem[]> => {
  const items = await db.select().from(portfolioItems).orderBy(desc(portfolioItems.createdAt));
  return items.map((p) => ({
    slug: p.slug,
    title: p.title,
    category: p.category as PortfolioItem["category"],
    summary: p.summary || "",
    outcome: p.outcome || "",
    stack: (p.stack as string[]) || [],
    liveUrl: p.liveUrl || "",
    imageUrl: p.imageUrl || "",
  }));
});

export const getPortfolioItems = cache(async () => (localPreview ? previewPortfolioItems : loadPortfolioItems()));

// ── Team ──
const loadTeamMembers = cachedRead(TEAM_CACHE_TAG, async (): Promise<TeamMember[]> => {
  const members = await db.select().from(teamMembers).orderBy(asc(teamMembers.order));
  return members.map((m) => ({
    name: m.name,
    role: m.role,
    bio: m.bio || "",
    linkedinUrl: m.linkedinUrl || null,
    email: m.email || null,
    facebookUrl: m.facebookUrl || null,
  }));
});

export const getTeamMembers = cache(async () => (localPreview ? previewTeamMembers : loadTeamMembers()));

// ── Testimonials ──
const loadTestimonials = cachedRead(TESTIMONIALS_CACHE_TAG, async (): Promise<Testimonial[]> => {
  const items = await db.select().from(testimonials).orderBy(asc(testimonials.order));
  return items.map((t) => ({
    name: t.name,
    company: t.company || "",
    review: t.review,
    stars: t.stars ?? 5,
    mediaUrl: t.mediaUrl || null,
    mediaType: (t.mediaType as "image" | "video" | null) || null,
  }));
});

export const getTestimonials = cache(async () => (localPreview ? previewTestimonials : loadTestimonials()));

// ── FAQ ──
const loadFaqRows = cachedRead(FAQ_CACHE_TAG, () => db.select().from(faqItems).orderBy(asc(faqItems.order)));

export const getFaqItems = cache(async (): Promise<FaqItem[]> => {
  if (localPreview) return previewFaqItems;
  const [items, catalogue, work] = await Promise.all([loadFaqRows(), getServices(), getPortfolioItems()]);
  return items.map(f => ({
    question: f.question,
    answer: f.answer.startsWith("We offer fixed-price packages starting from PKR 10,000")
      ? startingPrice(catalogue.find(s => s.id === "web-dev")) + " Custom projects are quoted individually."
      : f.answer.startsWith("Absolutely. Our portfolio showcases") ? portfolioAnswer(work) : f.answer,
  }));
});

// ── Pricing ──
const loadPricingPlans = cachedRead(PRICING_CACHE_TAG, async (): Promise<PricingPlan[]> => {
  const items = await db.select().from(pricingPlans).orderBy(asc(pricingPlans.order));
  return items.map((p) => ({
    name: p.name,
    description: p.description || "",
    pricePkr: p.pricePkr ?? 0,
    priceUsd: p.priceUsd ?? 0,
    featured: p.featured ?? false,
    features: (p.features as string[]) || [],
  }));
});

export const getPricingPlans = cache(async () => (localPreview ? previewPricingPlans : loadPricingPlans()));

// ── Careers ──
const loadJobOpenings = cachedRead(JOB_OPENINGS_CACHE_TAG, async (): Promise<JobOpening[]> => {
  const items = await db.select().from(jobOpenings).orderBy(asc(jobOpenings.order));
  return items.map((j) => ({
    id: j.id,
    title: j.title,
    department: j.department,
    location: j.location,
    type: j.type,
    salary: j.salary || "",
    description: j.description,
    tags: (j.tags as string[]) || [],
  }));
});

export const getJobOpenings = cache(async () => (localPreview ? previewJobOpenings : loadJobOpenings()));

// ── Stats ──
const loadStats = cachedRead(STATS_CACHE_TAG, async (): Promise<Stat[]> => {
  const items = await db.select().from(stats).orderBy(asc(stats.order));
  return items.filter(s => !/^(client retention|team disciplines)$/i.test(s.label)).map((s) => ({
    label: s.label,
    value: s.value,
    suffix: s.suffix || undefined,
  }));
});

export const getStats = cache(async () => (localPreview ? previewStats : loadStats()));

// ── Trusted client logos ──
const loadClientLogos = cachedRead(CLIENT_LOGOS_CACHE_TAG, async (): Promise<ClientLogo[]> => {
  const items = await db.select().from(clientLogos).orderBy(asc(clientLogos.order));
  return items.map((c) => ({
    name: c.name,
    logoUrl: c.logoUrl,
  }));
});

export const getClientLogos = cache(async () => (localPreview ? previewClientLogos : loadClientLogos()));

// ── Site Settings ──
// Settings are per-field overrides on top of static defaults (not a content
// list), so an unset field falling back to its default is correct here —
// unlike the content getters above, this isn't "fake data standing in for an
// empty admin table."
export type SiteSettings = typeof staticSite;

// Cached for the same reason as testimonials above: the layout reads it on
// every request, and the raw rows are tiny and identical for every visitor.
const loadSiteSettingRows = unstable_cache(
  () => withRetry(() => db.select().from(siteSettings)),
  ["site-settings"],
  { tags: [SITE_SETTINGS_CACHE_TAG], revalidate: 3600 },
);

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const settings: SiteSettings = {
    ...staticSite,
    socials: { ...staticSite.socials },
  };

  if (localPreview) return settings;

  try {
    const rows = await loadSiteSettingRows();
    for (const row of rows) {
      switch (row.key) {
        case "site_name": settings.name = row.value; break;
        case "site_description": settings.description = row.value; break;
        case "site_email": settings.email = row.value; break;
        case "site_phone": settings.phone = row.value; break;
        case "site_whatsapp": settings.whatsapp = row.value; break;
        case "site_location": settings.location = row.value; break;
        case "social_linkedin": settings.socials.linkedin = row.value; break;
        case "social_instagram": settings.socials.instagram = row.value; break;
        case "social_facebook": settings.socials.facebook = row.value; break;
      }
    }
  } catch (error) {
    console.error("getSiteSettings DB error:", error);
  }

  return settings;
});
