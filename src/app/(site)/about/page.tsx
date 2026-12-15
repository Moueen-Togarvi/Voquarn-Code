import { PageStructuredData } from "@/components/seo/page-structured-data";
import { PageIntro } from "@/components/studio/page-intro";
import { Reveal, RevealLines } from "@/components/studio/reveal";
import { ULink } from "@/components/studio/buttons";
import { buildMetadata } from "@/lib/metadata";
import { values } from "@/lib/site-data";
import { AboutBento } from "@/components/studio/about-bento";
import { getStats } from "@/lib/data";

const pageTitle = "About Voquarn Code | Software Studio in Bahawalnagar, Pakistan";
const pageDescription =
  "Meet Voquarn Code, a software studio in Bahawalnagar, Pakistan. Explore our team, projects and process for building websites, apps, games and AI workflows.";

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/about",
  {
    keywords: [
      "about Voquarn Code",
      "web development studio Pakistan",
      "digital agency team",
      "AI automation studio",
      "website design company Pakistan",
    ],
  },
);

// Regenerated hourly so stat edits in the admin reach this page.
export const revalidate = 3600;

export default async function AboutPage() {
  const stats = await getStats().catch(() => []);

  return (
    <>
      <PageStructuredData path="/about" name={pageTitle} description={pageDescription} type="AboutPage" breadcrumbs={[{name:"Home",path:"/"},{name:"About",path:"/about"}]} />
      <PageIntro
        eyebrow="About"
        title={["A studio for games", "and the web."]}
        intro={<>Based in <ULink href="/locations/bahawalnagar">Bahawalnagar, Pakistan</ULink>, Voquarn Code builds websites, mobile apps, games and business software. Meet <ULink href="/ceo">Moueen Togarvi</ULink>, our founder, and explore <ULink href="/portfolio">our work</ULink>.</>}
      />

      <section className="n-wrap pb-24 md:pb-32">
        <AboutBento stats={stats} />
      </section>

      <section className="border-t border-[var(--line)] py-20 md:py-32">
        <div className="n-wrap grid gap-10 md:grid-cols-12 md:gap-8">
          <Reveal as="p" className="n-label md:col-span-3" variant="fade">
            Our story
          </Reveal>
          <div className="md:col-span-8">
            <RevealLines as="h2" className="n-h3 max-w-[22ch]" lines={["Built around one frustration:", "websites that look busy", "and do very little."]} />
            <Reveal className="n-lead mt-10 max-w-2xl space-y-5 text-[var(--ink-2)]" delay={0.1}>
              <p>
                Too many businesses were buying websites and digital services that looked busy but did very little to support trust, clarity, or lead flow.
              </p>
              <p>
                We built the studio around tighter collaboration across design, development, analytics, and operations so each project behaves like a real business asset instead of a disconnected deliverable.
              </p>
              <p>
                That means fewer handoff problems, faster decisions, and a stronger line between what we ship and the outcomes clients actually care about.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--line)] py-20 md:py-28">
        <div className="n-wrap grid gap-12 md:grid-cols-2 md:gap-8">
          <Reveal>
            <div className="n-rule mb-6" />
            <p className="n-label">Mission</p>
            <p className="n-h4 mt-4 max-w-md">
              Build digital systems that make businesses easier to trust, easier to buy from, and easier to scale.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="n-rule mb-6" />
            <p className="n-label">Vision</p>
            <p className="n-h4 mt-4 max-w-md">
              Become a go-to execution partner for growth-minded brands across Pakistan and beyond.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="border-t border-[var(--line)] py-20 md:py-32">
        <div className="n-wrap">
          <Reveal as="p" className="n-label mb-8" variant="fade">
            Core values
          </Reveal>
          <RevealLines as="h2" className="n-h2 mb-14 max-w-[14ch] md:mb-20" lines={["How we like", "to work."]} />
          <ol className="border-b border-[var(--line)]">
            {values.map((value, i) => (
              <li key={value} data-reveal="" className="grid grid-cols-[3.5rem_1fr] items-baseline border-t border-[var(--line)] py-6 md:grid-cols-12 md:py-8">
                <span className="n-accent-text text-[13px] tabular-nums md:col-span-3">{String(i + 1).padStart(2, "0")}</span>
                <span className="n-h3 md:col-span-9">{value}</span>
              </li>
            ))}
          </ol>
          <Reveal className="mt-12 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
            <ULink href="/team" accent>
              Meet the team
            </ULink>
            <ULink href="/contact">Start a project</ULink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
