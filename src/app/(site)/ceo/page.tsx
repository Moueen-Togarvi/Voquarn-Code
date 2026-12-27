import Image from "next/image";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { Reveal, RevealLines } from "@/components/studio/reveal";
import { Btn, ULink } from "@/components/studio/buttons";
import { buildMetadata } from "@/lib/metadata";
import { personJsonLd } from "@/lib/schema";
import { getSiteSettings } from "@/lib/data";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { GamesSpotlight } from "@/components/studio/games-spotlight";

const pageTitle = "Moueen Togarvi, Founder & CEO | Voquarn";
const pageDescription =
  "Meet Moueen Togarvi, Founder and CEO of Voquarn, leading web development, AI automation, and product engineering delivery.";

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/ceo",
  {
    keywords: [
      "Moueen Togarvi",
      "Voquarn founder",
      "software engineer CEO Pakistan",
      "AI automation expert",
      "web development leader",
    ],
  },
);

// Regenerated hourly so admin edits to site settings reach the live page
// without a redeploy.
export const revalidate = 3600;

export default async function CeoPage() {
  const site = await getSiteSettings();

  return (
    <>
      <PageStructuredData path="/ceo" name={pageTitle} description={pageDescription} type="ProfilePage"
        mainEntity={personJsonLd({
          name: "Moueen Togarvi",
          jobTitle: "Founder and Chief Executive Officer",
          description: pageDescription,
          path: "/ceo",
        })}
      />
      <header className="n-wrap ceo-hero">
        <p className="ceo-hero__eyebrow">Founder &amp; CEO</p>
        <p className="ceo-hero__intro">A software engineer from Bahawalnagar, Pakistan.</p>
        <h1 className="ceo-hero__title">
          <span className="ceo-hero__portrait" role="img" aria-label="Portrait of Moueen Togarvi" tabIndex={0}>
            <Image
              src="/images/team/moueen-togarvi.png"
              alt=""
              width={72}
              height={72}
              priority
            />
            <span className="ceo-hero__tooltip" aria-hidden="true">Founder &amp; CEO</span>
          </span>{" "}
          Moueen Togarvi {" "}
          <span className="ceo-hero__title-muted">is the founder &amp; CEO of Voquarn.</span>
        </h1>
        <div className="ceo-hero__story">
          <p>
            Moueen started as a solo software engineer in a small town. <strong>Voquarn grew from a practical idea:</strong> help businesses build a digital presence without a large upfront investment.
          </p>
          <p>
            Today he leads the <strong>engineering, AI workflows and product delivery</strong> behind the studio&apos;s work, turning ambitious ideas into practical websites, apps and software.
          </p>
        </div>
        <div className="ceo-hero__links">
          <WhatsAppLink
            href={`https://wa.me/${site.whatsapp}?text=Hi%20Moueen,%20I%20would%20like%20to%20discuss%20a%20strategic%20project%20with%20Voquarn.`}
            className="n-link"
          >
            Message on WhatsApp
          </WhatsAppLink>
          <ULink href={site.socials.linkedin} arrow="up-right" external>
            Voquarn on LinkedIn
          </ULink>
          <GamesSpotlight />
        </div>
      </header>

      <section className="border-t border-[var(--line)] py-10 md:py-14">
        <div className="n-wrap">
          <h2 className="ceo-principles-title">How Moueen leads the work</h2>
          <ol className="mt-8 border-b border-[var(--line)]">
              {[
                {
                  title: "Velocity over bureaucracy",
                  body: "Moueen keeps feedback loops short, decisions clear and delivery focused on working software.",
                },
                {
                  title: "AI-first engineering standards",
                  body: "He plans AI integrations around useful workflows and the problems a business needs to solve.",
                },
                {
                  title: "Uncompromising digital credibility",
                  body: "He expects every website and product to feel clear, credible and ready for real customers.",
                },
              ].map((pillar, index) => (
                <li key={pillar.title} data-reveal="" className="grid grid-cols-[3rem_1fr] border-t border-[var(--line)] py-7">
                  <span className="n-accent-text pt-1.5 text-[13px] tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3 className="n-h4">{pillar.title}</h3>
                    <p className="n-body mt-2 max-w-xl text-[var(--ink-2)]">&ldquo;{pillar.body}&rdquo;</p>
                  </div>
                </li>
              ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-[var(--line)] py-10 md:py-14">
        <div className="n-wrap grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <RevealLines as="h2" className="n-h2 max-w-[16ch]" lines={["Scope your project", "with the founder."]} />
            <Reveal as="p" className="n-lead mt-6 max-w-xl text-[var(--ink-2)]" delay={0.1}>
              Discuss architecture, timelines and growth goals directly with Moueen.
            </Reveal>
          </div>
          <Reveal className="md:col-span-4 md:text-right" delay={0.2}>
            <Btn href="/contact">Book a strategy call</Btn>
          </Reveal>
        </div>
      </section>
    </>
  );
}
