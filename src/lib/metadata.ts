import type { Metadata } from "next";
import { site } from "@/lib/site-data";
import { getSiteUrl } from "@/lib/site-url";

// Brand + head terms that belong on every page. Page-specific long-tail and
// question-style keywords are passed per page via `options.keywords`, so no
// single page ends up diluted across every term the agency targets.
const defaultKeywords = [
  "Voquarn Code",
  "web development agency",
  "app development",
  "AI automation",
  "Next.js development",
  "digital agency Pakistan",
  "website design Pakistan",
  "software house Pakistan",
  "web development Bahawalnagar",
  "web design company Punjab",
  "hire Next.js developers",
  "custom software development agency",
  "AI chatbot development",
  "SaaS development company",
  "ecommerce website development Pakistan",
];

type BuildMetadataOptions = {
  image?: string;
  keywords?: string[];
  noIndex?: boolean;
  type?: "website" | "article";
  section?: string;
  tags?: string[];
  publishedTime?: string;
  modifiedTime?: string;
  author?: { name: string; url: string };
};

export function parseBlogPage(value?: string | null): number {
  const page = value && /^[1-9]\d*$/.test(value) ? Number(value) : 1;
  return Number.isSafeInteger(page) ? page : 1;
}

/** Keep only the meaningful blog pagination parameter; discard tracking and filters. */
function canonicalPath(path: string): string {
  const url = new URL(path || "/", getSiteUrl());
  const pathname = url.pathname.replace(/\/+$/, "") || "/";
  const page = parseBlogPage(url.searchParams.get("page"));
  return pathname === "/blog" && page > 1
    ? `${pathname}?page=${page}`
    : pathname;
}

export function buildMetadata(
  title: string,
  description: string,
  path = "/",
  options: BuildMetadataOptions = {},
): Metadata {
  const siteUrl = getSiteUrl();
  const noIndex = options.noIndex || (process.env.NODE_ENV === "development" && process.env.VOQUARN_LOCAL_PREVIEW === "1");
  const normalisedPath = canonicalPath(path);
  const url = new URL(normalisedPath, siteUrl).toString();
  const imageUrl = options.image ? new URL(options.image, siteUrl).toString() : undefined;
  const images = imageUrl
    ? [
        {
          url: imageUrl,
          ...(imageUrl.endsWith("/preview") ? { width: 1200, height: 675 } : {}),
          alt: `${title} — ${site.name}`,
        },
      ]
    : undefined;

  const openGraph: NonNullable<Metadata["openGraph"]> =
    options.type === "article"
      ? {
          title,
          description,
          siteName: site.name,
          type: "article",
          section: options.section,
          tags: options.tags,
          url,
          locale: "en_PK",
          ...(images ? { images } : {}),
          publishedTime: options.publishedTime,
          modifiedTime: options.modifiedTime || options.publishedTime,
          ...(options.author ? { authors: [new URL(options.author.url, siteUrl).toString()] } : {}),
        }
      : {
          title,
          description,
          siteName: site.name,
          type: "website",
          url,
          locale: "en_PK",
          ...(images ? { images } : {}),
        };

  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
  const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION;
  const verification: Metadata["verification"] = {};
  if (googleVerification) verification.google = googleVerification;
  if (bingVerification) {
    verification.other = { "msvalidate.01": bingVerification };
  }

  return {
    title,
    description,
    applicationName: site.name,
    authors: [options.author ? { ...options.author, url: new URL(options.author.url, siteUrl).toString() } : { name: site.name, url: siteUrl.toString() }],
    creator: site.name,
    publisher: site.name,
    keywords: Array.from(new Set([site.name, ...(options.keywords ?? defaultKeywords)])),
    metadataBase: siteUrl,
    alternates: {
      canonical: normalisedPath,
    },
    ...(Object.keys(verification).length > 0 ? { verification } : {}),
    category: options.section === "Sport" ? "Sport" : "Technology",
    classification: options.section === "Sport"
      ? "Sports articles and fixture guides"
      : "Web development, mobile apps, SaaS, games, and AI automation",
    referrer: "origin-when-cross-origin",
    formatDetection: {
      email: false,
      address: false,
      telephone: false,
    },
    other: {
      "geo.region": "PK-PB",
      "geo.placename": "Bahawalnagar, Punjab, Pakistan",
      ICBM: "29.9955, 73.2713",
    },
    // `src/app/icon.png` and `src/app/apple-icon.png` are auto-injected by
    // Next.js at the correct sizes. Generic pages intentionally omit OG images
    // so shared links do not pick up the old space/moon artwork.
    robots: {
      index: !noIndex,
      follow: !noIndex,
      googleBot: {
        index: !noIndex,
        follow: !noIndex,
        "max-image-preview": normalisedPath === "/about" ? "none" : "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph,
    twitter: {
      card: imageUrl ? "summary_large_image" : "summary",
      title,
      description,
      ...(imageUrl ? { images: [imageUrl] } : {}),
    },
  };
}
