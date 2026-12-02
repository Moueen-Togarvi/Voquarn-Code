import type React from "react";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { PageIntro } from "@/components/studio/page-intro";
import { Reveal, RevealLines } from "@/components/studio/reveal";
import { Btn } from "@/components/studio/buttons";
import { buildMetadata } from "@/lib/metadata";
import { teamMemberJsonLd } from "@/lib/schema";
import { getTeamMembers, getSiteSettings } from "@/lib/data";

const pageTitle = "Voquarn Code Team | Engineering, Design & Growth Leadership";
const pageDescription =
  "Meet the Voquarn Code team behind high-converting websites, apps, games, AI automation, and client delivery.";

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/team",
  {
    keywords: [
      "Voquarn Code team",
      "web development team Pakistan",
      "design and engineering team",
      "digital agency experts",
    ],
  },
);

// Regenerated hourly so admin edits to team members reach the live site
// without a redeploy.
export const revalidate = 3600;

export default async function TeamPage() {
  const [members, site] = await Promise.all([getTeamMembers(), getSiteSettings()]);

  return (
    <>
      <PageStructuredData path="/team" name={pageTitle} description={pageDescription} type="AboutPage" />
      {members.length > 0 && <JsonLd data={members.map(teamMemberJsonLd)} />}
      <PageIntro
        eyebrow="Team"
        title={["Small team,", "senior hands."]}
        intro="No layers of managers. The people you talk to are the people who design, architect and ship your system."
      />

      {members.length > 0 ? (
        <section className="n-wrap pb-24 md:pb-32">
          <ul className="border-b border-[var(--line)]">
            {members.map((member, index) => (
              <li
                key={member.name}
                data-reveal=""
                style={{ "--reveal-delay": `${Math.min(index, 5) * 0.05}s` } as React.CSSProperties}
                className="grid gap-4 border-t border-[var(--line)] py-8 md:grid-cols-12 md:gap-8 md:py-10"
              >
                <div className="md:col-span-5">
                  <h2 className="n-h3">{member.name}</h2>
                  <p className="mt-2 text-[14px] text-[var(--ink-2)]">{member.role}</p>
                </div>
                <div className="md:col-span-5">
                  {member.bio ? <p className="n-body text-[var(--ink-2)]">{member.bio}</p> : null}
                </div>
                <div className="flex flex-wrap gap-x-5 gap-y-1 text-[14px] md:col-span-2 md:flex-col md:items-end">
                  <a href={member.linkedinUrl || site.socials.linkedin} target="_blank" rel="noreferrer" className="n-link">
                    LinkedIn
                  </a>
                  {member.facebookUrl ? (
                    <a href={member.facebookUrl} target="_blank" rel="noreferrer" className="n-link">
                      Facebook
                    </a>
                  ) : null}
                  <a href={`mailto:${member.email || site.email}`} className="n-link">
                    Email
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="border-t border-[var(--line)] py-20 md:py-28">
        <div className="n-wrap grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-8">
            <Reveal as="p" className="n-label mb-6" variant="fade">
              Open positions
            </Reveal>
            <RevealLines as="h2" className="n-h2 max-w-[14ch]" lines={["Want to build", "with us?"]} />
            <Reveal as="p" className="n-lead mt-6 max-w-xl text-[var(--ink-2)]" delay={0.1}>
              Browse open roles or send a spontaneous application. We make decisions within 48 hours.
            </Reveal>
          </div>
          <Reveal className="md:col-span-4 md:text-right" delay={0.2}>
            <Btn href="/careers">View open roles</Btn>
          </Reveal>
        </div>
      </section>
    </>
  );
}
