import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHead } from "@/components/studio/page-head";
import { SocialIcon } from "@/components/studio/social-icon";
import { buildMetadata } from "@/lib/metadata";
import { personJsonLd, teamMemberJsonLd } from "@/lib/schema";
import { getTeamMembers, getSiteSettings, localPreview } from "@/lib/data";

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

export const revalidate = 3600;

const teamArt = [
  "/images/team/engineering.webp",
  "/images/team/design.webp",
  "/images/team/client.webp",
];

export default async function TeamPage() {
  const [members, site] = await Promise.all([getTeamMembers(), getSiteSettings()]);
  const otherMembers = members.filter((member) => !/^moueen\s+togarvi$/i.test(member.name.trim()));

  return (
    <div className="n-wrap team-page">
      <PageStructuredData path="/team" name={pageTitle} description={pageDescription} type="AboutPage" />
      <JsonLd data={[
        personJsonLd({
          name: "Moueen Togarvi",
          jobTitle: "Founder and Chief Executive Officer",
          description: "Leading the thinking, engineering and delivery behind Voquarn Code.",
          path: "/ceo",
        }),
        ...otherMembers.map(teamMemberJsonLd),
      ]} />
      <PageHead
        title="Team"
        intro={localPreview
          ? "Meet the founder and explore sample team roles in this local preview."
          : "Small team, senior hands. The people you talk to are the people who build it."}
      />

      <article className="team-founder" aria-labelledby="team-founder-title">
        <div className="team-founder__main">
          <span className="team-founder__portrait" role="img" aria-label="Portrait of Moueen Togarvi" tabIndex={0}>
            <Image
              src="/images/team/moueen-togarvi.png"
              alt=""
              fill
              priority
              sizes="116px"
            />
            <span className="team-founder__tooltip" aria-hidden="true">Founder &amp; CEO</span>
          </span>
          <div className="team-founder__copy">
            <h2 id="team-founder-title">Moueen Togarvi.</h2>
            <p className="team-founder__description">Leading the thinking, engineering and delivery behind Voquarn Code.</p>
            <div className="team-founder__actions">
              <Link href="/ceo" className="team-founder__link">
                Meet the founder <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
              <nav className="team-founder__socials" aria-label="Moueen Togarvi social links">
                <a href={`mailto:${site.email}`} aria-label="Email Moueen Togarvi" title="Email"><SocialIcon name="email" size={16} /></a>
                <a href={site.socials.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" title="Facebook"><SocialIcon name="facebook" size={16} /></a>
                <a href="https://x.com/Moueen_togarvi" target="_blank" rel="noopener noreferrer" aria-label="X" title="X"><SocialIcon name="x" size={16} /></a>
                <a href={site.socials.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" title="Instagram"><SocialIcon name="instagram" size={16} /></a>
                <a href="https://github.com/Moueen-Togarvi" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub"><SocialIcon name="github" size={16} /></a>
              </nav>
            </div>
          </div>
        </div>
      </article>

      {otherMembers.length > 0 ? (
        <section className="team-list-section" aria-labelledby="team-list-title">
          <div className="team-list-heading">
            <h2 id="team-list-title">People behind the work</h2>
            <span>{localPreview ? "SAMPLE ROLES" : `${otherMembers.length} TEAM MEMBERS`}</span>
          </div>
          <ul className="ed-groups team-list">
            {otherMembers.map((member, index) => (
              <li key={member.name} className="ed-person team-person">
                <span className="team-person__visual" aria-hidden="true">
                  <Image src={teamArt[index % teamArt.length]} alt="" fill sizes="80px" />
                </span>
                <div className="team-person__copy">
                  <h3>{member.name}</h3>
                  <span>{member.role}</span>
                  {member.bio ? <p>{member.bio}</p> : null}
                </div>
                <div className="team-person__links">
                  <a href={member.linkedinUrl || site.socials.linkedin} target="_blank" rel="noreferrer" aria-label={`${member.name} on LinkedIn`} className="ed-social">
                    <SocialIcon name="linkedin" />
                  </a>
                  {member.facebookUrl ? (
                    <a href={member.facebookUrl} target="_blank" rel="noreferrer" aria-label={`${member.name} on Facebook`} className="ed-social">
                      <SocialIcon name="facebook" />
                    </a>
                  ) : null}
                  <a href={`mailto:${member.email || site.email}`} aria-label={`Email ${member.name}`} className="ed-social">
                    <SocialIcon name="email" />
                  </a>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <p className="team-careers-link">
        Want to build with us? <Link href="/careers" className="n-link text-[var(--ink)]">{localPreview ? "Explore sample roles" : "See open roles"} →</Link>
      </p>
    </div>
  );
}
