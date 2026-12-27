import { portfolioAnswer, publicServices, startingPrice } from "./discovery";
import { cache } from "react";
import { unstable_cache } from "next/cache";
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
// table and unavailable content.
async function withRetry<T>(fn: () => Promise<T>, retries = 3, baseDelayMs = 500): Promise<T> {
  let lastError: unknown;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      if (attempt < retries) {
        await new Promise((resolve) => setTimeout(resolve, baseDelayMs * 2 ** attempt));
      }
    }
  }
  throw lastError;
}

// Cache tags for the two layout-level reads below. Admin writes call
// revalidateTag with these so an edit shows up right away instead of waiting
// out the hourly window.
export const SITE_SETTINGS_CACHE_TAG = "site-settings";
export const TESTIMONIALS_CACHE_TAG = "testimonials";
export const SERVICES_CACHE_TAG = "services";

// Every database getter below is wrapped in React's cache() so multiple calls to the
// same function within one request (e.g. the root layout and the page it
// wraps both needing site settings) hit the database once, not twice. Without
// this, every page load paid for duplicate round-trips on top of each other
// — the exact kind of overhead that hurts most on high-latency connections.

// ── Blog Posts (content/blogs/*.md) ──
export const getBlogPosts = getMarkdownBlogPosts;
export const getBlogPost = getMarkdownBlogPost;

// ── Services ──
const loadServices = unstable_cache(async (): Promise<Service[]> => {
  try {
    return await withRetry(async () => {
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
  } catch (error) {
    console.error("getServices DB error:", error);
    throw error;
  }
}, ["services"], { tags: [SERVICES_CACHE_TAG], revalidate: 3600 });

export const getServices = cache(async () => publicServices(localPreview ? previewServices : await loadServices()));

export const getService = cache(async (slug: string): Promise<Service | undefined> => {
  return (await getServices()).find((service) => service.id === slug);
});

// ── Portfolio ──
export const getPortfolioItems = cache(async (): Promise<PortfolioItem[]> => {
  if (localPreview) return previewPortfolioItems;
  try {
    return await withRetry(async () => {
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
  } catch (error) {
    console.error("getPortfolioItems DB error:", error);
    throw error;
  }
});

// ── Team ──
export const getTeamMembers = cache(async (): Promise<TeamMember[]> => {
  if (localPreview) return previewTeamMembers;
  try {
    return await withRetry(async () => {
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
  } catch (error) {
    console.error("getTeamMembers DB error:", error);
    throw error;
  }
});

// ── Testimonials ──
// Read by the site layout, so every dynamically rendered page (and every ISR
// regeneration) used to pay a Neon round-trip for it — a slow one whenever the
// free-tier compute had suspended. unstable_cache keeps the rows in the Next
// data cache instead; admin writes push through immediately via revalidateTag.
// The fetch throws rather than swallowing errors so a failed query is never
// what gets cached for the next hour.
const loadTestimonials = unstable_cache(
  async (): Promise<Testimonial[]> =>
    withRetry(async () => {
      const items = await db.select().from(testimonials).orderBy(asc(testimonials.order));
      return items.map((t) => ({
        name: t.name,
        company: t.company || "",
        review: t.review,
        stars: t.stars ?? 5,
        mediaUrl: t.mediaUrl || null,
        mediaType: (t.mediaType as "image" | "video" | null) || null,
      }));
    }),
  ["testimonials"],
  { tags: [TESTIMONIALS_CACHE_TAG], revalidate: 3600 },
);

export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  if (localPreview) return previewTestimonials;
  try {
    return await loadTestimonials();
  } catch (error) {
    console.error("getTestimonials DB error:", error);
    throw error;
  }
});

// ── FAQ ──
export const getFaqItems = cache(async (): Promise<FaqItem[]> => {
  if (localPreview) return previewFaqItems;
  try {
    const [items, catalogue, work] = await Promise.all([
      withRetry(async () => db.select().from(faqItems).orderBy(asc(faqItems.order))),
      getServices(), getPortfolioItems(),
    ]);
    return items.map(f => ({
      question: f.question,
      answer: f.answer.startsWith("We offer fixed-price packages starting from PKR 10,000")
        ? startingPrice(catalogue.find(s => s.id === "web-dev")) + " Custom projects are quoted individually."
        : f.answer.startsWith("Absolutely. Our portfolio showcases") ? portfolioAnswer(work) : f.answer,
    }));
  } catch (error) {
    console.error("getFaqItems DB error:", error);
    throw error;
  }
});

// ── Pricing ──
export const getPricingPlans = cache(async (): Promise<PricingPlan[]> => {
  if (localPreview) return previewPricingPlans;
  try {
    return await withRetry(async () => {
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
  } catch (error) {
    console.error("getPricingPlans DB error:", error);
    throw error;
  }
});

// ── Careers ──
export const getJobOpenings = cache(async (): Promise<JobOpening[]> => {
  if (localPreview) return previewJobOpenings;
  try {
    return await withRetry(async () => {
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
  } catch (error) {
    console.error("getJobOpenings DB error:", error);
    throw error;
  }
});

// ── Stats ──
export const getStats = cache(async (): Promise<Stat[]> => {
  if (localPreview) return previewStats;
  try {
    return await withRetry(async () => {
      const items = await db.select().from(stats).orderBy(asc(stats.order));
      return items.filter(s => !/^(client retention|team disciplines)$/i.test(s.label)).map((s) => ({
        label: s.label,
        value: s.value,
        suffix: s.suffix || undefined,
      }));
    });
  } catch (error) {
    console.error("getStats DB error:", error);
    throw error;
  }
});

// ── Trusted client logos ──
export const getClientLogos = cache(async (): Promise<ClientLogo[]> => {
  if (localPreview) return previewClientLogos;
  try {
    return await withRetry(async () => {
      const items = await db.select().from(clientLogos).orderBy(asc(clientLogos.order));
      return items.map((c) => ({
        name: c.name,
        logoUrl: c.logoUrl,
      }));
    });
  } catch (error) {
    console.error("getClientLogos DB error:", error);
    throw error;
  }
});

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
