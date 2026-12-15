import { publicRoutes } from "@/lib/public-routes";
import { getSiteUrl } from "@/lib/site-url";

// Regenerated hourly for CMS services. Markdown publication requires a deployment.
export const revalidate = 3600;

function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function entry(
  url: string,
  lastModified: Date | undefined,
  changeFrequency: "weekly" | "monthly" | "yearly",
  priority: number,
) {
  return [
    "<url>",
    `<loc>${escapeXml(url)}</loc>`,
    ...(lastModified ? [`<lastmod>${lastModified.toISOString()}</lastmod>`] : []),
    `<changefreq>${changeFrequency}</changefreq>`,
    `<priority>${priority.toFixed(2)}</priority>`,
    "</url>",
  ].join("\n");
}

export async function GET() {
  const siteUrl = getSiteUrl();
  const sources = await publicRoutes().catch((error) => {
    console.error("Sitemap sources unavailable:", error);
    return null;
  });
  // Never cache a successful but incomplete sitemap during a database outage.
  if (!sources) return new Response("Sitemap temporarily unavailable", {
    status: 503,
    headers: { "Retry-After": "300", "Cache-Control": "no-store" },
  });
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...sources.map(route => entry(
      new URL(route.path || "/", siteUrl).toString(),
      "lastModified" in route ? route.lastModified : undefined,
      route.changeFrequency, route.priority,
    )),
    "</urlset>",
    "",
  ].join("\n");

  // Cache-Control is centralised in next.config.ts:headers().
  return new Response(body, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
