import { ContactPanel } from "@/components/ui/contact-panel";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { PageIntro } from "@/components/studio/page-intro";
import { buildMetadata } from "@/lib/metadata";
import { getSiteSettings } from "@/lib/data";
import { Reveal } from "@/components/studio/reveal";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";

const pageTitle = "Contact Voquarn Code | Web, App & Game Development Studio";
const pageDescription =
  "Contact Voquarn Code or book a consultation for website development, app development, SaaS builds, games, and AI automation projects.";
const pageKeywords = [
  "hire web development agency Pakistan",
  "hire Next.js developer Pakistan",
  "get website development quote",
  "hire mobile app developers",
  "SaaS development consultation",
  "AI automation consultation Pakistan",
  "web development company Bahawalnagar contact",
  "software house Punjab Pakistan",
];

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/contact",
  {
    keywords: pageKeywords,
  },
);

// Regenerated hourly so admin edits to site settings (email, phone, WhatsApp)
// reach the live page without a redeploy.
export const revalidate = 3600;

export default async function ContactPage() {
  const site = await getSiteSettings();

  return (
    <>
      <PageStructuredData
        path="/contact"
        name={pageTitle}
        description={pageDescription}
        type="ContactPage"
        keywords={pageKeywords}
      />
      <PageIntro
        eyebrow="Contact"
        title={["Let’s talk about", "what’s next."]}
        intro="Tell us what you are building. We reply within hours, with a clear next step and an honest view of scope."
      />

      <section className="n-wrap grid gap-16 pb-24 md:grid-cols-12 md:gap-8 md:pb-32">
        <Reveal className="md:col-span-7">
          <ContactPanel />
        </Reveal>

        <Reveal className="md:col-span-4 md:col-start-9" delay={0.15}>
          <dl className="border-b border-[var(--line)]">
            {[
              { label: "Write", value: site.email, href: `mailto:${site.email}` },
              { label: "Call", value: site.phone, href: `tel:${site.phone.replace(/\s+/g, "")}` },
              { label: "Studio", value: site.location },
            ].map((row) => (
              <div key={row.label} className="border-t border-[var(--line)] py-5">
                <dt className="n-label">{row.label}</dt>
                <dd className="mt-1 text-[1.15rem] tracking-[-0.02em]">
                  {row.href ? (
                    <a href={row.href} className="n-link">
                      {row.value}
                    </a>
                  ) : (
                    row.value
                  )}
                </dd>
              </div>
            ))}
            <div className="border-t border-[var(--line)] py-5">
              <dt className="n-label">Elsewhere</dt>
              <dd className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
                <WhatsAppLink href={`https://wa.me/${site.whatsapp}`} className="n-link">
                  WhatsApp
                </WhatsAppLink>
                <a href={site.socials.linkedin} target="_blank" rel="noreferrer" className="n-link">
                  LinkedIn
                </a>
                <a href={site.socials.instagram} target="_blank" rel="noreferrer" className="n-link">
                  Instagram
                </a>
                <a href={site.socials.facebook} target="_blank" rel="noreferrer" className="n-link">
                  Facebook
                </a>
              </dd>
            </div>
          </dl>
          <p className="mt-6 text-[13px] text-[var(--ink-2)]">Usually replying within a few hours, Monday to Saturday.</p>
        </Reveal>
      </section>
    </>
  );
}
