import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";

// Loads every content/site file through the same getters the pages use, then
// sends the forms against a fake Resend. No credentials or network needed.
const savedFetch = globalThis.fetch;
const savedError = console.error;

type SentEmail = { to: string[]; subject: string; html: string; reply_to?: string; attachments?: { filename: string; content: string }[] };

async function checkContent() {
  const data = await import("../src/lib/data");
  const { parseSiteContent } = await import("../src/lib/site-content");
  const [services, portfolio, team, testimonials, faq, jobs, stats, logos, settings] = await Promise.all([
    data.getServices(), data.getPortfolioItems(), data.getTeamMembers(), data.getTestimonials(), data.getFaqItems(),
    data.getJobOpenings(), data.getStats(), data.getClientLogos(), data.getSiteSettings(),
  ]);
  for (const [name, list] of Object.entries({ services, portfolio, team, testimonials, faq, stats, logos })) {
    assert.ok(list.length > 0, `${name} must not be empty`);
  }
  assert.ok(!services.some((service) => service.id === "ai-automation"));
  const videoProjects = portfolio.filter((item) => item.videoUrl);
  assert.equal(videoProjects.length, 4, "All four video projects must be in the portfolio");
  for (const item of videoProjects) {
    assert.equal(item.category, "Motion Graphics");
    assert.ok(item.imageUrl, `${item.title} needs a video poster`);
    assert.ok(existsSync(path.join("public", item.videoUrl!)), `Missing video public${item.videoUrl}`);
  }
  const motion = services.find((service) => service.id === "motion-graphics");
  assert.equal(motion?.subServices?.length, 5, "Motion graphics must list all five video packages");
  for (const packageItem of motion?.subServices ?? []) {
    assert.equal(packageItem.priceUsd, 15);
    assert.equal(packageItem.pricePkr, 0);
    assert.equal(packageItem.priceUsdt, 0);
  }
  assert.equal(new Set(jobs.map((job) => job.id)).size, jobs.length, "Career ids must be unique");
  assert.match(settings.email, /^[^\s@]+@[^\s@]+$/);
  assert.match(settings.whatsapp, /^\d+$/);

  for (const { name, review, excerpt } of testimonials) {
    if (excerpt) assert.ok(review.includes(excerpt), `${name}: excerpt must be quoted word for word from the review`);
  }

  const images = [...portfolio.map((item) => item.imageUrl), ...testimonials.map((item) => item.mediaUrl), ...logos.map((logo) => logo.logoUrl)];
  for (const image of images) {
    if (image?.startsWith("/")) assert.ok(existsSync(path.join("public", image)), `Missing image public${image}`);
  }

  assert.throws(() => parseSiteContent("no frontmatter", "x.md"), /missing frontmatter/);
  assert.throws(() => parseSiteContent("---\norder: one\n---\n", "x.md").number("order"), /"order" must be a number/);

  const { GET: sitemap } = await import("../src/app/sitemap.xml/route");
  const xml = await (await sitemap()).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
  const posts = await data.getBlogPosts();
  assert.equal(new Set(urls).size, urls.length);
  assert.equal(urls.filter((url) => url.includes("/solutions/")).length, 6);
  assert.equal(urls.filter((url) => url.includes("/blog/")).length, posts.length);
  const expected = [
    "/faq", "/locations/bahawalnagar", "/services/ecommerce",
    ...services.map((item) => `/services/${item.id}`), ...portfolio.map((item) => `/portfolio/${item.slug}`),
    ...jobs.map((job) => `/careers/${job.id}`), ...posts.map((post) => `/blog/${post.slug}`),
  ];
  for (const page of expected) assert.ok(urls.includes(`https://www.voquarn.com${page}`), page);
  console.log(`Site content checks passed: ${urls.length} sitemap URLs, ${posts.length} blogs.`);
  return jobs[0]?.title;
}

async function checkForms(role: string | undefined) {
  let sent: SentEmail[] = [];
  let failFrom = Infinity;
  globalThis.fetch = async (input, init) => {
    assert.equal(String(input), "https://api.resend.com/emails");
    sent.push(JSON.parse(String(init?.body)));
    return sent.length >= failFrom ? new Response("{}", { status: 500 }) : Response.json({ id: "test" });
  };
  let client = 0;
  const post = async (handler: (request: Request) => Promise<Response>, body: object, ip = `192.0.2.${++client}`) => {
    sent = [];
    return handler(new Request("https://www.voquarn.com/api", { method: "POST", headers: { "x-real-ip": ip }, body: JSON.stringify(body) }));
  };
  process.env.CONTACT_TO_EMAIL = "inbox@example.com";
  process.env.RESEND_API_KEY = "test";

  const { POST: contact } = await import("../src/app/api/contact/route");
  const inquiry = { name: "Test", email: "client@example.com", service: "Web", subject: "Hello", message: "Hi" };
  assert.equal((await post(contact, inquiry)).status, 200);
  assert.deepEqual(sent.map((email) => email.to[0]), ["inbox@example.com", "client@example.com"]);
  assert.equal(sent[0].reply_to, "client@example.com");
  for (let i = 0; i < 5; i++) assert.equal((await post(contact, inquiry, "198.51.100.1")).status, 200);
  assert.equal((await post(contact, inquiry, "198.51.100.1")).status, 429);
  assert.equal(sent.length, 0);

  if (role) {
    const { POST: apply } = await import("../src/app/api/apply/route");
    const cv = Buffer.from("%PDF-1.4 test").toString("base64");
    const application = {
      name: "Test", email: "applicant@example.com", phone: "123", role,
      fileName: "cv.pdf", fileData: `data:application/pdf;base64,${cv}`,
    };
    assert.equal((await post(apply, application)).status, 200);
    assert.deepEqual(sent[0].attachments, [{ filename: "cv.pdf", content: cv }]);
    assert.equal(sent[0].to[0], "inbox@example.com");
    assert.equal((await post(apply, { ...application, role: "Closed role" })).status, 400);

    failFrom = 1;
    assert.equal((await post(apply, application)).status, 502, "An undelivered application must not report success");
    failFrom = 2;
    assert.equal((await post(apply, application)).status, 200, "A failed confirmation must not fail a delivered application");
    failFrom = Infinity;
    delete process.env.RESEND_API_KEY;
    assert.equal((await post(apply, application)).status, 503);
  }
  console.log("Form checks passed: submissions are emailed, and failures are reported.");
}

async function main() {
  console.error = () => {};
  try {
    await checkForms(await checkContent());
  } finally {
    globalThis.fetch = savedFetch;
    console.error = savedError;
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
