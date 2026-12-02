import { HomeHero } from "@/components/studio/home-hero";
import { StickyWordmark } from "@/components/studio/sticky-wordmark";
import { ProcessSteps } from "@/components/studio/process-steps";
import { ListRows } from "@/components/studio/list-rows";
import { ClientLogos } from "@/components/studio/client-logos";
import { PinnedWork } from "@/components/studio/pinned-work";
import { FaqRows } from "@/components/studio/faq-rows";
import { ReviewRows } from "@/components/studio/review-rows";
import { Reveal, RevealLines } from "@/components/studio/reveal";
import { ULink } from "@/components/studio/buttons";
import { SUITES } from "@/lib/suites";
import { gamesFirst } from "@/lib/service-priority";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { faqJsonLd } from "@/lib/schema";
import { buildMetadata } from "@/lib/metadata";
import {
  getFaqItems,
  getPortfolioItems,
  getServices,
  getTestimonials,
  getStats,
  getClientLogos,
  getClientCategories,
} from "@/lib/data";

const pageTitle = "Voquarn Code | Web Development, Apps & AI Automation Studio";
const pageDescription =
  "Voquarn Code builds conversion-focused websites, mobile apps, games, and AI automation workflows for businesses in Pakistan and worldwide.";
const pageKeywords = [
  "web development company Pakistan",
  "web design agency Pakistan",
  "mobile app development company Pakistan",
  "SaaS development company Pakistan",
  "AI automation agency Pakistan",
  "AI agent development company",
  "Next.js development agency",
  "ecommerce website development Pakistan",
  "custom software development Pakistan",
  "web development company Bahawalnagar",
  "digital agency Punjab Pakistan",
  "hire web developers Pakistan",
  "conversion focused website design",
];

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/",
  {
    keywords: pageKeywords,
  },
);

// Regenerated hourly so admin content changes (services, portfolio,
// testimonials, FAQ, blog) reach the live homepage without a redeploy.
export const revalidate = 3600;

const processSteps = [
  { title: "Discover", body: "A short call about your goals, then a written scope and a clear price." },
  { title: "Design", body: "Real screens with your content and brand, signed off before any code." },
  { title: "Build", body: "Engineered, connected to your tools and tested on real devices." },
  { title: "Launch and care", body: "Live on your domain, then updates, analytics and support as you grow." },
];

export default async function HomePage() {
  const [services, portfolioItems, testimonials, faqItems, stats, clientLogos, clientCategories] = await Promise.all([
    getServices(),
    getPortfolioItems(),
    getTestimonials(),
    getFaqItems(),
    getStats(),
    getClientLogos(),
    getClientCategories(),
  ]);

  return (
    <div className="relative">
      <PageStructuredData
        path="/"
        name={pageTitle}
        description={pageDescription}
        keywords={pageKeywords}
        breadcrumbs={[{ name: "Home", path: "/" }]}
      />
      <JsonLd data={faqJsonLd(faqItems)} />

      <div className="relative -mb-[90svh]">
        <HomeHero />
        <StickyWordmark
          stats={stats}
          leftLabel="Voquarn Code is a studio in Pakistan"
          rightLabel="Games, engineering and AI"
        />
      </div>

      <section className="relative overflow-hidden bg-[var(--ground)] pb-14 pt-14 md:pb-20 md:pt-20">
        <div className="n-wrap">
          <Reveal as="p" className="n-label mb-8" variant="fade">
            The studio
          </Reveal>
          <RevealLines as="h2" className="n-h2 max-w-[16ch] !text-[clamp(1.8rem,3.9vw,3.6rem)]" lines={["One studio for games,", "web, apps and AI."]} />
          <Reveal className="n-lead mt-8 max-w-xl text-[var(--ink-2)]" delay={0.15}>
            A senior team that stays with you from the first call to long after launch.
          </Reveal>
          <div className="mt-[5px]">
            <ProcessSteps steps={processSteps} />
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--line)] py-14 md:py-20">
        <div className="n-wrap">
          <ListRows
            label="What we do"
            size="lg"
            rows={gamesFirst(services).map((service) => ({
              title: service.title,
              description: <span className="line-clamp-3">{service.description}</span>,
              href: `/services/${service.id}`,
            }))}
          />
          <div className="mt-10 md:grid md:grid-cols-12">
            <div className="md:col-span-9 md:col-start-4">
              <ULink href="/services" accent>
                All services and pricing
              </ULink>
            </div>
          </div>
        </div>
      </section>

      <ClientLogos logos={clientLogos} categories={clientCategories} />

      <PinnedWork id="portfolio" items={portfolioItems} />

      <section className="pb-14 pt-14 md:pb-20 md:pt-20">
        <div className="n-wrap">
          <Reveal as="p" className="n-label mb-8" variant="fade">
            Industry suites
          </Reveal>
          <RevealLines as="h2" className="n-h2 mb-14 max-w-[14ch] md:mb-20" lines={["Six systems we", "build and run."]} />
          <ListRows
            size="lg"
            rows={SUITES.map((suite) => ({
              title: suite.title,
              description: suite.description,
              href: `/contact?suite=${suite.id}`,
            }))}
          />
          <div className="mt-10">
            <ULink href="/contact" accent>
              Request a demo
            </ULink>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--line)] py-14 md:py-20">
        <div className="n-wrap grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <Reveal as="p" className="n-label mb-6" variant="fade">
              FAQ
            </Reveal>
            <RevealLines as="h2" className="n-h3" lines={["Common", "questions"]} />
            <Reveal as="p" className="n-body mt-6 max-w-xs text-[var(--ink-2)]" delay={0.1}>
              <span data-speakable>
                Clear answers about our web development, app development, SaaS, game development, and AI automation services.
              </span>
            </Reveal>
          </div>
          <div className="md:col-span-8">
            <FaqRows items={faqItems} />
          </div>
        </div>
      </section>

      <section id="reviews" className="border-t border-[var(--line)] py-14 md:py-20">
        <div className="n-wrap">
          <Reveal as="p" className="n-label mb-8" variant="fade">
            Client words
          </Reveal>
          <RevealLines as="h2" className="n-h2 mb-10 max-w-[14ch] !text-[clamp(1.8rem,3.4vw,3.1rem)] md:mb-12" lines={["What it’s like", "to work with us."]} />
          <ReviewRows reviews={testimonials} />
        </div>
      </section>
    </div>
  );
}
