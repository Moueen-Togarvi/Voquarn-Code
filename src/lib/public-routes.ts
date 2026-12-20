import { getServices, getBlogPosts, getPortfolioItems, getJobOpenings } from "@/lib/data";
import { SUITES } from "@/lib/suites";
import { groups, toolsCatalog } from "@/lib/tools-catalog";

const staticRoutes = [
  { path: "", changeFrequency: "weekly", priority: 1 },
  { path: "/services", changeFrequency: "weekly", priority: 0.95 },
  { path: "/portfolio", changeFrequency: "monthly", priority: 0.85 },
  { path: "/blog", changeFrequency: "weekly", priority: 0.85 },
  { path: "/contact", changeFrequency: "yearly", priority: 0.8 },
  { path: "/about", changeFrequency: "yearly", priority: 0.7 },
  { path: "/team", changeFrequency: "monthly", priority: 0.65 },
  { path: "/ceo", changeFrequency: "yearly", priority: 0.6 },
  { path: "/careers", changeFrequency: "weekly", priority: 0.6 },
  { path: "/faq", changeFrequency: "monthly", priority: 0.7 },
  { path: "/locations/bahawalnagar", changeFrequency: "monthly", priority: 0.7 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.2 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.2 },
] as const;


export async function publicRoutes() {
  const [services, posts, projects, jobs] = await Promise.all([
    getServices(), getBlogPosts(), getPortfolioItems(), getJobOpenings(),
  ]);
  const page = (path: string) => ({path, changeFrequency:"monthly" as const, priority:0.8});
  return [
    ...staticRoutes,
    page("/tools"),
    ...groups.map(group => page("/tools/" + group)),
    ...toolsCatalog.map(tool => ({ ...page(tool.path), lastModified: new Date(tool.updated) })),
    ...services.map(s => page("/services/" + s.id)),
    ...SUITES.map(s => page("/solutions/" + s.slug)),
    ...projects.map(p => page("/portfolio/" + p.slug)),
    ...jobs.map(j => page("/careers/" + j.id)),
    ...posts.map(p => ({
      path: "/blog/" + p.slug, lastModified: new Date(p.modifiedAt || p.publishedAt),
      changeFrequency: "weekly" as const, priority: 0.9,
    })),
  ];
}
