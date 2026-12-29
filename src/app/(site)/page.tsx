import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Briefcase, CalendarDays, Code2, Compass, FlaskConical, Hotel, PenTool, Rocket, Sprout, Stethoscope, Store } from "lucide-react";
import { SocialIcon } from "@/components/studio/social-icon";
import { BlogCover } from "@/components/studio/blog-cover";
import { FaqRows } from "@/components/studio/faq-rows";
import { HomeServices } from "@/components/studio/home-services";
import { GamesSpotlight } from "@/components/studio/games-spotlight";
import { FeaturedVideos } from "@/components/studio/featured-videos";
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
  getClientLogos,
  getBlogPosts,
  getSiteSettings,
} from "@/lib/data";

const pageTitle = "Web, Apps, Games & Motion Graphics | Voquarn Code";
const pageDescription =
  "Voquarn Code builds websites, mobile apps, games, SaaS products, and motion graphics videos for businesses in Pakistan and worldwide.";
const pageKeywords = [
  "web development company Pakistan",
  "web design agency Pakistan",
  "mobile app development company Pakistan",
  "SaaS development company Pakistan",
  "Next.js development agency",
  "ecommerce website development Pakistan",
  "custom software development Pakistan",
  "web development company Bahawalnagar",
  "digital agency Punjab Pakistan",
  "hire web developers Pakistan",
  "conversion focused website design",
  "motion graphics and explainer videos Pakistan",
];

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/",
  {
    keywords: pageKeywords,
  },
);

/** Picks an icon for an industry suite from its title. */
function suiteIcon(title: string) {
  if (/hospital|clinic/i.test(title)) return Stethoscope;
  if (/retail|pos|store/i.test(title)) return Store;
  if (/lab/i.test(title)) return FlaskConical;
  if (/hotel/i.test(title)) return Hotel;
  if (/dairy|farm/i.test(title)) return Sprout;
  return Briefcase;
}

const stepIcons = [Compass, PenTool, Code2, Rocket];

const processSteps = [
  { title: "Discover", body: "A short call about your goals, then a written scope and a clear price." },
  { title: "Design", body: "Real screens with your content and brand, signed off before any code." },
  { title: "Build", body: "Engineered, connected to your tools and tested on real devices." },
  { title: "Launch and care", body: "Live on your domain, then updates, analytics and support as you grow." },
];

export default async function HomePage() {
  const [services, portfolioItems, testimonials, faqItems, clientLogos, posts, settings] =
    await Promise.all([
      getServices(),
      getPortfolioItems(),
      getTestimonials(),
      getFaqItems(),
      getClientLogos(),
      getBlogPosts(),
      getSiteSettings(),
    ]);
  const work = portfolioItems.filter((item) => item.imageUrl);
  const videoWork = portfolioItems.filter((item) => item.videoUrl);
  const socials = [
    { label: "Instagram", icon: "instagram" as const, href: settings.socials.instagram },
    { label: "Facebook", icon: "facebook" as const, href: settings.socials.facebook },
    { label: "TikTok", icon: "tiktok" as const, href: settings.socials.tiktok },
    { label: "Pinterest", icon: "pinterest" as const, href: settings.socials.pinterest },
    { label: "YouTube", icon: "youtube" as const, href: settings.socials.youtube },
    { label: "itch.io", icon: "itch" as const, href: "https://voquarn.itch.io" },
    { label: "CrazyGames", icon: "crazygames" as const, href: "https://www.crazygames.com" },
    { label: "Email", icon: "email" as const, href: `mailto:${settings.email}` },
  ].filter((social) => social.href);

  return (
    <div className="n-wrap">
      <PageStructuredData
        path="/"
        name={pageTitle}
        description={pageDescription}
        keywords={pageKeywords}
        breadcrumbs={[{ name: "Home", path: "/" }]}
      />
      <JsonLd data={faqJsonLd(faqItems)} />

      <section className="ed-hero">
        <span className="ed-mascot-ring">
          <Image src="/voquarn-mark.svg" alt="Voquarn logo" width={128} height={143} className="ed-mascot ed-logo" priority />
        </span>
        <div className="min-w-0">
          <h1 className="n-h1">
            Voquarn
            <span className="ed-meta">Est. 2026, Pakistan</span>
          </h1>
          <p className="mt-3 text-[1.375rem] font-medium text-[var(--ink-2)]">Software, Games &amp; Motion Graphics Studio</p>
          <p className="mt-6 max-w-[38rem] text-[clamp(1.4rem,2.6vw,1.875rem)] leading-[1.45] tracking-[-0.035em] text-[var(--ink-2)]" data-speakable>
            Voquarn Code is a Pakistan-based studio for{" "}
            <span className="inline-flex max-w-full items-center gap-2 align-middle">
              <strong className="ed-hero-service whitespace-nowrap">game development,</strong>
              <GamesSpotlight />
            </span>{" "}
            <strong className="ed-hero-service">websites</strong>{", "}
            <strong className="ed-hero-service">mobile apps</strong>{", and "}
            <strong className="ed-hero-service">SaaS</strong>{", plus "}
            <Link href="/services/motion-graphics" className="ed-hero-service-link">
              Motion Graphics &amp; Animation &amp; SaaS Explainer Videos
            </Link>
            {", serving businesses locally and worldwide."}
          </p>
          <div className="ed-cta mt-6 flex flex-wrap gap-4 text-sm text-[var(--ink-2)]">
            {socials.map((social) => (
              <a key={social.label} href={social.href} aria-label={social.label} title={social.label} target={social.icon === "email" ? undefined : "_blank"} rel="noreferrer" className="ed-social">
                <SocialIcon name={social.icon} />
              </a>
            ))}
          </div>
          <div className="ed-cta mt-5 flex flex-wrap gap-2.5">
            <Link href="/contact#meeting" className="ed-btn ed-btn--primary">
              <CalendarDays size={16} /> Book a call
            </Link>
            <a href="#work" className="ed-btn">
              See our work <ArrowRight size={16} />
            </a>
          </div>
        </div>
      </section>

      <HomeServices services={gamesFirst(services)} />

      <section id="work" className="ed-section">
        <div className="flex items-end justify-between gap-4">
          <h2 className="n-h2">Work</h2>
          <Link href="/portfolio" className="n-link text-sm">All work →</Link>
        </div>
        <p className="mt-2 text-sm text-[var(--ink-2)]">Scroll through all {work.length} projects →</p>
        <div className="ed-rail">
          {work.map((item) => (
            <a
              key={item.slug}
              className="ed-hl"
              href={item.liveUrl || `/portfolio/${item.slug}`}
              {...(item.liveUrl ? { target: "_blank", rel: "noreferrer" } : {})}
            >
              <span className="ed-shot">
                <Image src={item.imageUrl} alt={`${item.title} preview`} fill sizes="360px" className="object-cover" />
              </span>
              <span className="truncate font-medium">{item.title}</span>
              <span className="text-xs text-[var(--ink-2)]">{item.category}</span>
            </a>
          ))}
        </div>
      </section>

      {videoWork.length > 0 ? (
        <section className="ed-section" aria-labelledby="video-work-heading">
          <div className="mb-6 flex items-end justify-between gap-4">
            <div>
              <h2 id="video-work-heading" className="n-h2">Video work</h2>
              <p className="mt-2 text-sm text-[var(--ink-2)]">Watch our motion graphics projects, one after another.</p>
            </div>
            <Link href="/services/motion-graphics" className="n-link text-sm">Explore the service →</Link>
          </div>
          <FeaturedVideos items={videoWork} />
        </section>
      ) : null}

      {clientLogos.length ? (
        <section id="trusted" className="ed-section">
          <h2 className="n-h2">Teams we’ve worked with</h2>
          <div className="client-logo-marquee">
            <div className="client-logo-track" style={{ animationDuration: `${Math.max(28, clientLogos.length * 9)}s` }}>
              {Array.from({ length: 6 }, (_, copy) => (
                <ul key={copy} className="client-logo-set" aria-hidden={copy > 0}>
                  {clientLogos.map((logo, index) => (
                    <li key={`${logo.name}-${index}`} className="client-logo-item" title={logo.name}>
                      <span className="client-logo-mark">
                        <Image src={logo.logoUrl} alt={copy === 0 ? logo.name : ""} fill sizes="38px" unoptimized={!logo.logoUrl.startsWith("/")} />
                      </span>
                      <span className="client-logo-name" aria-hidden="true">{logo.name}</span>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="ed-section">
        <h2 className="n-h2">Industry suites</h2>
        <div className="ed-groups">
          {SUITES.map((suite) => (
            <Link key={suite.slug} href={`/solutions/${suite.slug}`} className="ed-group ed-group--link">
              {(() => {
                const Icon = suiteIcon(suite.title);
                return (
                  <span className="ed-svc-icon">
                    <Icon size={16} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                );
              })()}
              <h3 className="font-medium">{suite.title}</h3>
              <p className="text-sm text-[var(--ink-2)]">{suite.description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section id="blog" className="ed-section">
        <div className="flex items-end justify-between gap-4">
          <h2 className="n-h2">Blog</h2>
          <Link href="/blog" className="n-link text-sm">All posts →</Link>
        </div>
        <div className="ed-posts">
          {posts.slice(0, 4).map((post) => (
            <Link key={post.slug} href={`/blog/${post.slug}`} className="ed-post" aria-label={post.title}>
              <BlogCover title={post.title} category={post.category} slug={post.slug} className="blog-cover--thumb" />
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{post.title}</span>
                <span className="line-clamp-2 text-[13px] text-[var(--ink-2)]">{post.excerpt}</span>
              </span>
              <ArrowRight size={16} className="ed-go" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>

      <section id="process" className="ed-section">
        <h2 className="n-h2">How a project runs</h2>
        <ol className="ed-timeline">
          {processSteps.map((step, index) => {
            const Icon = stepIcons[index] ?? Briefcase;
            return (
            <li key={step.title} className="ed-step">
              <span className="ed-step-icon" aria-hidden="true">
                <Icon size={14} strokeWidth={2} />
              </span>
              <h3 className="font-medium">{step.title}</h3>
              <p className="mt-1 max-w-md text-sm text-[var(--ink-2)]">{step.body}</p>
            </li>
            );
          })}
        </ol>
      </section>

      {testimonials.length ? (
        <section id="reviews" className="ed-section">
          <h2 className="n-h2">Client words</h2>
          <div className="ed-reviews">
            <div className="ed-track">
              {[...testimonials, ...testimonials].map((review, index) => (
                <figure key={index} className="ed-review" aria-hidden={index >= testimonials.length}>
                  <blockquote className="line-clamp-4 text-[15px] leading-relaxed">{review.excerpt ?? review.review}</blockquote>
                  <figcaption className="leading-tight">
                    <b className="block text-[15px] font-semibold">{review.name}</b>
                    <small className="text-[var(--ink-2)]">{review.company}</small>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <section className="ed-section">
        <h2 className="n-h2 mb-5">Common questions</h2>
        <FaqRows items={faqItems} />
      </section>
    </div>
  );
}
