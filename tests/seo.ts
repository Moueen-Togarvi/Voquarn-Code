import { startingPrice, publicServices } from "../src/lib/discovery";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import blogRedirects from "../content/blog-redirects.json";
import { SUITES } from "../src/lib/suites";
import nextConfig from "../next.config";
import { buildMetadata, parseBlogPage } from "../src/lib/metadata";
import { parseFrontmatter } from "../src/lib/blog-frontmatter";
import { buildBlogIndexFromMarkdown } from "../src/lib/blog-index-builder";
import { blogPostJsonLd, serviceJsonLd, siteIdentityJsonLd, personJsonLd, webPageJsonLd } from "../src/lib/schema";
import { articleKeywordCluster } from "../src/lib/seo-keywords";
import { site, type Service } from "../src/lib/site-data";
import { GET as robots } from "../src/app/robots.txt/route";

async function main() {
  const person = personJsonLd({ name: "Moueen Togarvi", jobTitle: "Founder and CEO", description: "Studio founder", path: "/ceo" });
  const profile = webPageJsonLd({ path: "/ceo", name: "Founder", description: "Studio founder", type: "ProfilePage", mainEntity: person });
  assert.equal((profile.mainEntity as Record<string, unknown>)["@id"], "https://www.voquarn.com/ceo#person");
  assert.equal((profile.mainEntity as Record<string, unknown>)["@type"], "Person");
  const previousEnv = { NODE_ENV: process.env.NODE_ENV, VOQUARN_LOCAL_PREVIEW: process.env.VOQUARN_LOCAL_PREVIEW };
  try {
    Object.assign(process.env, { NODE_ENV: "development", VOQUARN_LOCAL_PREVIEW: "1" });
    assert.equal((buildMetadata("Preview", "Sample", "/").robots as { index: boolean }).index, false);
    Object.assign(process.env, { NODE_ENV: "production" });
    assert.equal((buildMetadata("Live", "Studio", "/").robots as { index: boolean }).index, true);
  } finally {
    for (const [key, value] of Object.entries(previousEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
  assert.equal(buildMetadata("Blog", "Guides", "/blog?page=2&utm_source=test#top").alternates?.canonical, "/blog?page=2");
  for (const path of ["/blog?page=1", "/blog?page=-2", "/blog?page=2junk", "/blog/?q=test"]) {
    assert.equal(buildMetadata("Blog", "Guides", path).alternates?.canonical, "/blog");
  }
  assert.equal(buildMetadata("Services", "Services", "/services/?utm_source=test").alternates?.canonical, "/services");
  assert.equal((buildMetadata("Admin", "Private", "/admin", { noIndex: true }).robots as { index: boolean }).index, false);
  for (const value of [undefined, "", "0", "-2", "2junk", "2e2", "2.5", "02", "9007199254740992"]) {
    assert.equal(parseBlogPage(value), 1);
  }
  assert.equal(parseBlogPage("2"), 2);
  assert.equal(parseBlogPage("999"), 999);
  const articleMetadata = buildMetadata("RAG", "Guide", "/blog/rag-vs-fine-tuning", { keywords: ["RAG vs fine tuning"] });
  assert.ok((articleMetadata.keywords as string[]).includes("RAG vs fine tuning"));
  assert.ok(!(articleMetadata.keywords as string[]).includes("website design Pakistan"));
  const authored = buildMetadata("RAG", "Guide", "/blog/rag-vs-fine-tuning", { type: "article", author: { name: "Moueen Togarvi", url: "/ceo" } });
  assert.deepEqual(authored.authors, [{ name: "Moueen Togarvi", url: "https://www.voquarn.com/ceo" }]);
  const sportsArticle = buildMetadata("FA Cup draw", "Fixture guide", "/blog/fa-cup-third-round-draw-january-2027", { type: "article", section: "Sport" });
  assert.equal(sportsArticle.category, "Sport");
  assert.equal(sportsArticle.classification, "Sports articles and fixture guides");
  const source = '---\ntitle: Test\nslug: test\ndescription: Test\ncategory: Test\nreadTime: 1 min\nstatus: published\npublishedAt: 2026-09-01\nmodifiedAt: 2026-09-02\n---\nText';
  assert.equal(parseFrontmatter(source, "test.md").frontmatter.modifiedAt, "2026-09-02");
  assert.throws(() => parseFrontmatter(source.replace("modifiedAt: 2026-09-02", "modifiedAt: invalid"), "test.md"));
  assert.throws(() => parseFrontmatter(source.replace("modifiedAt: 2026-09-02", "modifiedAt: 2026-08-01"), "test.md"));
  assert.deepEqual(articleKeywordCluster("RAG vs Fine-Tuning", "AI Infrastructure"), ["RAG vs Fine-Tuning", "AI Infrastructure"]);
  const posts = await buildBlogIndexFromMarkdown();
  const reviewed = posts.filter((post) => post.cornerstone);
  assert.ok(reviewed.length > 0);
  const slugs = new Set(posts.map((post) => post.slug));
  const redirects = await nextConfig.redirects!();
  assert.ok(redirects.some(rule => rule.source === "/services/ai-automation" && rule.destination === "/services" && rule.permanent));
  for (const suite of SUITES) {
    const destination = "/solutions/" + suite.slug;
    assert.ok(redirects.some(rule => rule.source === "/solutions/" + suite.id &&
      rule.destination === destination && rule.permanent), suite.slug);
    assert.ok(!redirects.some(rule => rule.source === destination), "Canonical suite must not redirect");
  }
  for (const [source, destination] of Object.entries(blogRedirects)) {
    assert.ok(!slugs.has(source), `Redirect must not hide a published article: ${source}`);
    assert.ok(slugs.has(destination), `Redirect must resolve to a published article: ${destination}`);
    assert.ok(!(destination in blogRedirects), `Redirect chains are not allowed: ${source}`);
    assert.ok(redirects.some((rule) => rule.source === `/blog/${source}` && rule.destination === `/blog/${destination}` && rule.permanent));
  }
  const paragraphOwners = new Map<string, Set<string>>();
  for (const post of posts) {
    const markdown = await readFile(`content/blogs/${post.slug}.md`, "utf8");
    for (const match of markdown.matchAll(/\]\(\/blog\/([^)#?\s]+)/g)) {
      assert.ok(slugs.has(match[1]), `Broken blog link in ${post.slug}: ${match[1]}`);
    }
    const { markdown: body } = parseFrontmatter(markdown, `${post.slug}.md`);
    for (const block of body.split(/\n\s*\n/)) {
      const paragraph = block.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
        .replace(/[*_`>#-]/g, " ").replace(/\s+/g, " ").trim().toLowerCase();
      if (paragraph.split(" ").length < 25) continue;
      const owners = paragraphOwners.get(paragraph) ?? new Set<string>();
      owners.add(post.slug);
      paragraphOwners.set(paragraph, owners);
    }
  }
  // Editorial regression guard against the retired topic × angle generators,
  // not a Google threshold or an assessment of semantic/factual quality.
  for (const owners of paragraphOwners.values()) {
    assert.ok(owners.size < 3, `Repeated long paragraph across published articles: ${[...owners].join(", ")}`);
  }
  const post = { ...reviewed[0], modifiedAt: "2026-10-03", sections: [] };
  assert.equal(blogPostJsonLd(post).dateModified, "2026-10-03");
  assert.equal((blogPostJsonLd(post).author as Record<string, unknown>)["@id"], "https://www.voquarn.com/ceo#person");
  assert.ok(!JSON.stringify(siteIdentityJsonLd(site)).includes('"aggregateRating"'));
  const identity = JSON.stringify(siteIdentityJsonLd(site));
  assert.ok(identity.includes("https://www.voquarn.com/voquarn-mark.png"));
  assert.ok(!identity.includes("og-default.jpg"));
  assert.ok(!("image" in blogPostJsonLd({ ...post, coverImage: null })));
  const about = buildMetadata("About", "Studio", "/about");
  assert.ok(JSON.stringify(about.robots).includes('"max-image-preview":"none"'));
  assert.ok(JSON.stringify(about.openGraph?.images).includes("/studio-preview.png"));
  assert.ok(JSON.stringify(about.twitter?.images).includes("/studio-preview.png"));
  const pricedService: Service = {
    id: "crm-systems", title: "CRM systems", description: "Business CRM", deliverables: [],
    subServices: [{ id: "clinic", name: "Clinic CRM", description: "Clinic workflow", features: [], pricePkr: 15000, priceUsdt: 50 }],
  };
  assert.equal(startingPrice(pricedService), "Clinic CRM starts at PKR 15,000 / USDT 50.");
  const catalogue = publicServices([{ ...pricedService, id: "web-dev" }]);
  assert.equal(publicServices(catalogue).length, catalogue.length);
  assert.ok(!catalogue.some(s => s.id === "ai-automation"));
  assert.ok(!catalogue.find(s => s.id === "ecommerce")?.subServices?.length);
  const crmOffers = serviceJsonLd(pricedService).offers as Array<{ priceSpecification: Array<Record<string, unknown>> }>;
  assert.equal(crmOffers.length, 1);
  assert.deepEqual(crmOffers[0].priceSpecification.map(({ price, priceCurrency }) => ({ price, priceCurrency })), [
    { price: 15000, priceCurrency: "PKR" },
    { price: 50, priceCurrency: "USDT" },
  ]);
  assert.ok(!JSON.stringify(crmOffers).includes('"billingDuration"'), "CRM prices must not specify a billing period");
  const motionService: Service = {
    id: "motion-graphics", title: "Motion Graphics & Video Production", description: "Animated video services", deliverables: [],
    subServices: [{ id: "explainer", name: "Explainer Videos", description: "Service explainer", features: [], pricePkr: 0, priceUsdt: 0, priceUsd: 15 }],
  };
  assert.equal(startingPrice(motionService), "Explainer Videos starts at $15.");
  const motionOffers = serviceJsonLd(motionService).offers as Array<{ priceSpecification: Array<Record<string, unknown>> }>;
  assert.deepEqual(motionOffers[0].priceSpecification.map(({ price, priceCurrency }) => ({ price, priceCurrency })), [
    { price: 15, priceCurrency: "USD" },
  ]);
  assert.ok(!JSON.stringify(serviceJsonLd({ ...pricedService, id: "web-dev" })).includes('"billingDuration"'), "Project prices must not acquire a subscription billing period");
  const rules = await robots().text();
  const groups = rules.split("User-agent: ").slice(1);
  for (const group of groups) {
    assert.ok(group.includes("Disallow: /api/"));
    assert.ok(group.includes("Allow: /"));
  }
  assert.ok(rules.includes("Sitemap: https://www.voquarn.com/sitemap.xml"));
  console.log(`SEO checks passed: canonicals, noindex, article dates, entity schema, ${groups.length} crawler groups, ${reviewed.length} reviewed posts.`);
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
