import { PageStructuredData } from "@/components/seo/page-structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { PageIntro } from "@/components/studio/page-intro";
import { Reveal, RevealLines } from "@/components/studio/reveal";
import { Btn, ULink } from "@/components/studio/buttons";
import { buildMetadata } from "@/lib/metadata";
import { personJsonLd } from "@/lib/schema";
import { getSiteSettings } from "@/lib/data";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";

const pageTitle = "Moueen Togarvi, Founder & CEO | Voquarn Code";
const pageDescription =
  "Meet Moueen Togarvi, Founder and CEO of Voquarn Code, leading web development, AI automation, and product engineering delivery.";

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/ceo",
  {
    keywords: [
      "Moueen Togarvi",
      "Voquarn Code founder",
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
      <PageStructuredData path="/ceo" name={pageTitle} description={pageDescription} type="ProfilePage" />
      <JsonLd
        data={personJsonLd({
          name: "Moueen Togarvi",
          jobTitle: "Founder and Chief Executive Officer",
          description: pageDescription,
          path: "/ceo",
        })}
      />
      <PageIntro
        eyebrow="Our CEO"
        title={["Moueen", "Togarvi."]}
        intro="Founder and CEO. Moueen leads Voquarn Code with one focus: high-performance, AI-integrated digital systems that drive measurable business outcomes without corporate bloat."
      />

      <section className="border-t border-[var(--line)] py-20 md:py-28">
        <div className="n-wrap grid gap-12 md:grid-cols-12 md:gap-8">
          <Reveal className="md:col-span-4">
            <div className="relative flex aspect-square items-end overflow-hidden rounded-[4px] bg-[var(--night)] p-6 text-[var(--on-night)]">
              <div
                aria-hidden="true"
                className="absolute inset-x-[-20%] bottom-[-50%] h-full rounded-[50%]"
                style={{ background: "radial-gradient(closest-side, rgba(123,63,228,0.55), rgba(255,84,0,0.2) 60%, transparent 75%)" }}
              />
              <span aria-hidden="true" className="relative text-[clamp(4rem,9vw,7rem)] font-semibold leading-none tracking-[-0.06em]">
                MT
              </span>
            </div>
            <p className="mt-5 text-[1.2rem] font-medium tracking-[-0.02em]">Moueen Togarvi</p>
            <p className="text-[14px] text-[var(--ink-2)]">Founder &amp; Chief Executive Officer</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-[14px]">
              <WhatsAppLink
                href={`https://wa.me/${site.whatsapp}?text=Hi%20Moueen,%20I%20would%20like%20to%20discuss%20a%20strategic%20project%20with%20Voquarn%20Code.`}
                className="n-link n-link--accent"
              >
                Message on WhatsApp
              </WhatsAppLink>
              <ULink href={site.socials.linkedin} arrow="up-right" external>
                Voquarn on LinkedIn
              </ULink>
            </div>
          </Reveal>

          <div className="md:col-span-7 md:col-start-6">
            <Reveal as="p" className="n-lead text-[var(--ink-2)]">
              Moueen combines deep technical engineering expertise with strategic product vision. He oversees the core architecture,
              AI workflow integrations, and deployment standards across all client engagements at Voquarn Code.
            </Reveal>
            <ol className="mt-14 border-b border-[var(--line)]">
              {[
                {
                  title: "Velocity over bureaucracy",
                  body: "Lengthy meetings and corporate ceremony destroy product momentum. We keep feedback loops instant, documentation crisp, and the focus on shipping software that converts.",
                },
                {
                  title: "AI-first engineering standards",
                  body: "AI is not a gimmick tacked onto a website. We build lead scoring, automated triage and smart workflows directly into the foundations of the product.",
                },
                {
                  title: "Uncompromising digital credibility",
                  body: "Your website is your storefront. If it looks generic or loads slowly, high-intent buyers leave. Every pixel we deploy should reflect leadership in your industry.",
                },
              ].map((pillar, index) => (
                <li key={pillar.title} data-reveal="" className="grid grid-cols-[3rem_1fr] border-t border-[var(--line)] py-7">
                  <span className="n-accent-text pt-1.5 text-[13px] tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h2 className="n-h4">{pillar.title}</h2>
                    <p className="n-body mt-2 max-w-xl text-[var(--ink-2)]">&ldquo;{pillar.body}&rdquo;</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="border-t border-[var(--line)] py-20 md:py-28">
        <div className="n-wrap grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <RevealLines as="h2" className="n-h2 max-w-[16ch]" lines={["Scope your project", "with the founder."]} />
            <Reveal as="p" className="n-lead mt-6 max-w-xl text-[var(--ink-2)]" delay={0.1}>
              Skip the sales reps. Discuss architecture, timelines and growth goals directly with Moueen.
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
