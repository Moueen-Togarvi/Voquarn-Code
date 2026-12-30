import { cache } from "react";
import { portfolioAnswer, publicServices, startingPrice } from "./discovery";
import { readSiteCollection, readSiteFile } from "@/lib/site-content";
import { previewPortfolioItems, previewTeamMembers, previewTestimonials, previewJobOpenings, previewStats, previewClientLogos } from "@/lib/preview-data";
import type { Service, PortfolioItem, TeamMember, Testimonial, FaqItem, JobOpening, Stat, ClientLogo } from "@/lib/site-data";
import { site as staticSite } from "@/lib/site-data";
import { getMarkdownBlogPost, getMarkdownBlogPosts } from "@/lib/markdown-blogs";

// Swaps in labeled sample content for layout work. It is explicitly opt-in
// and never runs in production.
export const localPreview = process.env.NODE_ENV === "development" && process.env.VOQUARN_LOCAL_PREVIEW === "1";

// Markdown files are the source of truth for all content: articles live in
// content/blogs and everything else in content/site. A change goes live with
// the next deployment. Getters are wrapped in React's cache() so a layout and
// the page inside it parse the same files once per request.

// ── Blog Posts (content/blogs/*.md) ──
export const getBlogPosts = getMarkdownBlogPosts;
export const getBlogPost = getMarkdownBlogPost;

// ── Services (content/site/services/*.md) ──
export const getServices = cache(async (): Promise<Service[]> => {
  const entries = await readSiteCollection("services");
  return publicServices(entries.map((entry) => ({
    id: entry.slug,
    title: entry.text("title"),
    description: entry.requiredBody(),
    deliverables: entry.textList("deliverables"),
    subServices: entry.records("packages").map((item) => ({
      id: item.text("id"),
      name: item.text("name"),
      description: item.optionalText("description"),
      pricePkr: item.number("pricePkr", 0),
      priceUsdt: item.number("priceUsdt", 0),
      priceUsd: item.number("priceUsd", 0),
      features: item.textList("features"),
    })),
  })));
});

export const getService = cache(async (slug: string): Promise<Service | undefined> => {
  return (await getServices()).find((service) => service.id === slug);
});

// ── Portfolio (content/site/portfolio/*.md) ──
export const getPortfolioItems = cache(async (): Promise<PortfolioItem[]> => {
  if (localPreview) return previewPortfolioItems;
  return (await readSiteCollection("portfolio")).map((entry) => ({
    slug: entry.slug,
    title: entry.text("title"),
    category: entry.text("category") as PortfolioItem["category"],
    summary: entry.body,
    outcome: entry.optionalText("outcome"),
    stack: entry.textList("stack"),
    liveUrl: entry.optionalText("liveUrl"),
    imageUrl: entry.optionalText("imageUrl"),
    videoUrl: entry.optionalText("videoUrl"),
    uploadDate: entry.optionalText("uploadDate"),
    duration: entry.optionalText("duration"),
  }));
});

// ── Team (content/site/team/*.md) ──
export const getTeamMembers = cache(async (): Promise<TeamMember[]> => {
  if (localPreview) return previewTeamMembers;
  return (await readSiteCollection("team")).map((entry) => ({
    name: entry.text("name"),
    role: entry.text("role"),
    bio: entry.body,
    linkedinUrl: entry.optionalText("linkedinUrl") || null,
    email: entry.optionalText("email") || null,
    facebookUrl: entry.optionalText("facebookUrl") || null,
  }));
});

// ── Testimonials (content/site/testimonials/*.md) ──
export const getTestimonials = cache(async (): Promise<Testimonial[]> => {
  if (localPreview) return previewTestimonials;
  return (await readSiteCollection("testimonials")).map((entry) => ({
    name: entry.text("name"),
    company: entry.optionalText("company"),
    review: entry.requiredBody(),
    excerpt: entry.optionalText("excerpt") || undefined,
    stars: entry.number("stars", 5),
    mediaUrl: entry.optionalText("mediaUrl") || null,
    mediaType: (entry.optionalText("mediaType") || null) as Testimonial["mediaType"],
  }));
});

// ── FAQ (content/site/faq/*.md) ──
export const getFaqItems = cache(async (): Promise<FaqItem[]> => {
  const [entries, catalogue, work] = await Promise.all([
    readSiteCollection("faq"), getServices(), getPortfolioItems(),
  ]);
  return entries.map((entry) => {
    const answer = entry.requiredBody();
    return {
      question: entry.text("question"),
      answer: answer.startsWith("We offer fixed-price packages starting from PKR 8,000 / USDT 28")
        ? startingPrice(catalogue.find((s) => s.id === "web-dev")) + " Custom projects are quoted individually."
        : answer.startsWith("Absolutely. Our portfolio showcases") ? portfolioAnswer(work) : answer,
    };
  });
});

// ── Careers (content/site/careers/*.md) ──
export const getJobOpenings = cache(async (): Promise<JobOpening[]> => {
  if (localPreview) return previewJobOpenings;
  return (await readSiteCollection("careers")).map((entry) => ({
    id: entry.number("id"),
    datePosted: entry.optionalText("datePosted"),
    title: entry.text("title"),
    department: entry.text("department"),
    location: entry.text("location"),
    type: entry.text("type"),
    salary: entry.optionalText("salary"),
    description: entry.requiredBody(),
    tags: entry.textList("tags"),
  }));
});

// ── Stats (content/site/stats.md) ──
export const getStats = cache(async (): Promise<Stat[]> => {
  if (localPreview) return previewStats;
  return (await readSiteFile("stats")).records("stats").map((item) => ({
    label: item.text("label"),
    value: item.number("value"),
    suffix: item.optionalText("suffix") || undefined,
  }));
});

// ── Trusted client logos (content/site/client-logos.md) ──
export const getClientLogos = cache(async (): Promise<ClientLogo[]> => {
  if (localPreview) return previewClientLogos;
  return (await readSiteFile("client-logos")).records("logos").map((item) => ({
    name: item.text("name"),
    logoUrl: item.text("logoUrl"),
  }));
});

// ── Site settings (content/site/settings.md) ──
export type SiteSettings = typeof staticSite;

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const entry = await readSiteFile("settings");
  return {
    ...staticSite,
    name: entry.text("name"),
    description: entry.requiredBody(),
    email: entry.text("email"),
    phone: entry.text("phone"),
    whatsapp: entry.text("whatsapp"),
    location: entry.text("location"),
    socials: {
      linkedin: entry.text("linkedin"),
      instagram: entry.text("instagram"),
      facebook: entry.text("facebook"),
      tiktok: entry.optionalText("tiktok"),
      pinterest: entry.optionalText("pinterest"),
      youtube: entry.optionalText("youtube"),
    },
  };
});
