import Image from "next/image";
import "./about.css";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { buildMetadata } from "@/lib/metadata";

const title = "About Voquarn Code | Software Studio in Bahawalnagar, Pakistan";
const description = "Meet Voquarn Code, a software studio in Bahawalnagar, Pakistan building websites, apps, games and AI workflows with clients worldwide.";
export const metadata = buildMetadata(title, description, "/about");
export const revalidate = 3600;

const photos = [
  ["empty-lounge", "Sunlit office lounge with chairs and plants"],
  ["empty-studio", "Open studio with timber ceiling and work tables"],
  ["empty-meeting", "Quiet glass-walled meeting room"],
  ["empty-stairs", "Modern office staircase with natural light"],
  ["empty-desk", "Private workspace beside a tall window"],
] as const;

export default function AboutPage() {
  return <>
    <PageStructuredData path="/about" name={title} description={description} type="AboutPage"
      breadcrumbs={[{ name: "Home", path: "/" }, { name: "About", path: "/about" }]} />
    <main className="about-page">
      <section className="n-wrap about-gallery-section" aria-labelledby="about-gallery-title">
        <div className="about-gallery-caption">
          <span className="about-kicker">People and places</span>
          <h2 id="about-gallery-title">Built for better<br /><em>digital work.</em></h2>
          <p>Voquarn Code is a software studio from Bahawalnagar, Pakistan, creating websites, apps, games, SaaS products and AI workflows through a clear process from first idea to launch.</p>
        </div>
        <div className="about-gallery">
          {photos.map(([name, alt], index) => <div className={`about-gallery-tile about-gallery-tile-${index + 1}`} key={name}>
            <Image src={`/images/about-office/${name}.webp`} alt={alt} fill sizes="(max-width: 680px) 32vw, (max-width: 900px) 18vw, 170px" quality={90} priority={index < 3} />
          </div>)}
        </div>
        <p className="about-image-note">Office scenes are illustrative imagery.</p>
      </section>

    </main>
  </>;
}
