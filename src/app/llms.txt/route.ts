import { SUITES } from "@/lib/suites";
import { categories, groups, toolsCatalog } from "@/lib/tools-catalog";
import { getSiteUrl } from "@/lib/site-url";
import {
  getServices,
  getFaqItems,
  getPortfolioItems,
  getBlogPosts,
  getSiteSettings,
} from "@/lib/data";

// Built once per deployment, like the Markdown content it summarises.
export const dynamic = "force-static";

function formatPrice(pkr: number, usd: number) {
  if (!pkr && !usd) return "";
  const parts: string[] = [];
  if (pkr) parts.push(`PKR ${pkr.toLocaleString("en-PK")}`);
  if (usd) parts.push(`USD ${usd.toLocaleString("en-US")}`);
  return parts.join(" / ");
}

export async function GET() {
  const siteUrl = getSiteUrl();
  const abs = (path: string) => new URL(path, siteUrl).toString();

  const [siteSource, servicesSource, faqSource, portfolioSource, postsSource] = await Promise.allSettled([
    getSiteSettings(),
    getServices(),
    getFaqItems(),
    getPortfolioItems(),
    getBlogPosts(),
  ]);
  if (siteSource.status === "rejected" || servicesSource.status === "rejected" ||
      faqSource.status === "rejected" || portfolioSource.status === "rejected" ||
      postsSource.status === "rejected") {
    console.error("LLM summary sources unavailable");
    return new Response("Site summary temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
  }
  const site = siteSource.value;
  const services = servicesSource.value;
  const faqItems = faqSource.value;
  const portfolio = portfolioSource.value;
  const posts = postsSource.value;

  const lines: string[] = [];

  // ── Identity ──
  lines.push(`# ${site.name}`);
  lines.push("");
  lines.push(`> ${site.description}`);
  lines.push("");
  lines.push(
    `${site.name} is a digital agency based in ${site.location}, serving clients in Pakistan and internationally. We build websites, mobile apps, SaaS products, games, and AI automation workflows. Published starting prices use PKR and USD; billing terms and final scope depend on the service.`,
  );
  lines.push("");
  lines.push(`- Website: ${abs("/")}`);
  lines.push(`- Location: ${site.location}`);
  lines.push(`- Email: ${site.email}`);
  lines.push(`- Phone: ${site.phone}`);
  lines.push(`- WhatsApp: https://wa.me/${site.whatsapp}`);
  lines.push(`- LinkedIn: ${site.socials.linkedin}`);
  lines.push("");

  // ── Concise entity facts for direct answers and citations ──
  lines.push("## Quick facts");
  lines.push("");
  lines.push(`- **What is ${site.name}?** A web development, mobile app, SaaS, game development, and AI automation studio.`);
  lines.push(`- **Where is ${site.name} based?** ${site.location}.`);
  lines.push("- **Who does the agency serve?** Startups, local businesses, service companies, ecommerce brands, and international teams.");
  lines.push("- **Which markets are served?** Pakistan and remote clients worldwide, including the United States, United Kingdom, and United Arab Emirates.");
  lines.push("- **What currencies are supported?** Published packages use PKR and USD.");
  lines.push("- **How can a client start?** Use the contact page or WhatsApp to request discovery and a scoped quote.");
  lines.push("");

  // ── Services + pricing (the highest-value block for AI answers) ──
  if (services.length > 0) {
    lines.push("## Services and pricing");
    lines.push("");
    for (const service of services) {
      const isMonthly = service.id === "crm-systems";
      lines.push(`### ${service.title}`);
      lines.push("");
      lines.push(service.description);
      lines.push("");
      lines.push(`Page: ${abs(`/services/${service.id}`)}`);
      if (isMonthly) {
        lines.push("Billing: the starting prices below are per month. Annual and one-time purchase options are shown on the service page.");
      }
      if (service.deliverables.length > 0) {
        lines.push(`Deliverables: ${service.deliverables.join(", ")}`);
      }
      lines.push("");
      for (const sub of service.subServices || []) {
        const price = formatPrice(sub.pricePkr, sub.priceUsd);
        lines.push(
          `- **${sub.name}**${price ? ` — starting at ${price}${isMonthly ? " per month" : ""}` : ""}: ${sub.description}`,
        );
        if (sub.features.length > 0) {
          lines.push(`  - Includes: ${sub.features.join("; ")}`);
        }
      }
      lines.push("");
    }
  }

  // ── FAQ: verbatim question/answer pairs are what answer engines quote ──
  if (faqItems.length > 0) {
    lines.push("## Frequently asked questions");
    lines.push("");
    for (const item of faqItems) {
      lines.push(`### ${item.question}`);
      lines.push("");
      lines.push(item.answer);
      lines.push("");
    }
  }

  // ── Proof / case studies ──
  if (portfolio.length > 0) {
    lines.push("## Selected work");
    lines.push("");
    for (const item of portfolio) {
      lines.push(
        `- [${item.title}](${abs("/portfolio/" + item.slug)}) (${item.category}): ${item.summary}${item.outcome ? ` Outcome: ${item.outcome}` : ""}`,
      );
    }
    lines.push("");
  }

  // ── Key pages ──
  lines.push("## Industry software");
  for (const suite of SUITES) lines.push(`- [${suite.title}](${abs("/solutions/" + suite.slug)}): ${suite.description}`);
  lines.push("");
  lines.push("## Key pages");
  lines.push(`- [Home](${abs("/")}): Studio overview and capabilities.`);
  lines.push("- [Voquarn Games](https://games.voquarn.com): The Voquarn game studio.");
  lines.push(`- [Founder and CEO, Moueen Togarvi](${abs("/ceo")})`);
  lines.push(`- [Bahawalnagar studio](${abs("/locations/bahawalnagar")})`);
  lines.push(`- [Questions and starting prices](${abs("/faq")})`);
  lines.push("");
  lines.push(`- [Services](${abs("/services")}): Full service catalogue with scope and deliverables.`);
  lines.push(`- [Portfolio](${abs("/portfolio")}): Published projects and outcomes.`);
  lines.push(`- [About](${abs("/about")}): How the agency works and what it optimises for.`);
  lines.push(`- [Team](${abs("/team")}): The people delivering the work.`);
  lines.push(`- [Careers](${abs("/careers")}): Current openings and application details.`);
  lines.push(`- [Blog](${abs("/blog")}): Articles on game development, web engineering, AI workflows, and sport.`);
  lines.push(`- [Free online tools](${abs("/tools")}): ${toolsCatalog.length} browser-based tools for SEO, business planning, developers, design, image assets, and marketing.`);
  lines.push(`- [Full publication sitemap](${abs("/sitemap.xml")}): All published articles and public pages.`);
  lines.push(`- [Contact](${abs("/contact")}): Project enquiries and quotes.`);
  lines.push(`- [Privacy policy](${abs("/privacy")}): How submitted information is handled.`);
  lines.push(`- [Terms](${abs("/terms")}): Terms for using the website and services.`);
  lines.push("");

  lines.push("## Free online tools");
  lines.push("");
  for (const group of groups) {
    const items = toolsCatalog.filter((tool) => tool.category === group);
    lines.push(`### ${categories[group]}`);
    lines.push("");
    lines.push(`- [Browse ${categories[group]}](${abs(`/tools/${group}`)}): Category overview.`);
    for (const tool of items) {
      lines.push(`- [${tool.name}](${abs(tool.path)}): ${tool.description}`);
    }
    lines.push("");
  }

  // ── Articles ──
  if (posts.length > 0) {
    lines.push("## Selected articles");
    lines.push("");
    for (const post of posts.filter((post) => post.cornerstone).slice(0, 25)) {
      lines.push(`- [${post.title}](${abs(`/blog/${post.slug}`)}): ${post.excerpt}`);
    }
    lines.push("");
  }

  // Cache-Control is centralised in next.config.ts:headers().
  return new Response(lines.join("\n"), {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}
