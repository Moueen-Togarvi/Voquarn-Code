import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import "./about.css";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { Reveal } from "@/components/studio/reveal";
import { buildMetadata } from "@/lib/metadata";
import { values } from "@/lib/site-data";
import { getStats } from "@/lib/data";

const pageTitle = "About Voquarn Code | Software Studio in Bahawalnagar, Pakistan";
const pageDescription = "Meet Voquarn Code, a software studio in Bahawalnagar, Pakistan. Explore our team, projects and process for building websites, apps, games and AI workflows.";
export const metadata = buildMetadata(pageTitle, pageDescription, "/about", {
  keywords: ["about Voquarn Code", "web development studio Pakistan", "digital agency team", "AI automation studio", "website design company Pakistan"],
});
export const revalidate = 3600;

const stories = [
  { tag: "Growth", title: "The real cost of unclear design.", text: "Clear experiences help people make confident decisions and help businesses move forward.", image: "/about-growth-texture.png" },
  { tag: "Operations", title: "A thoughtful system behind every detail.", text: "We connect the product, the process and the technology so good work keeps working.", image: "/about-dark-device.png" },
  { tag: "Workflow", title: "Better work happens together.", text: "Close collaboration turns early ideas into useful products teams can be proud to share.", image: "/about-collaboration-hands.png" },
];

export default async function AboutPage() {
  const stats = await getStats().catch(() => []);
  return (
    <>
      <PageStructuredData path="/about" name={pageTitle} description={pageDescription} type="AboutPage" breadcrumbs={[{ name: "Home", path: "/" }, { name: "About", path: "/about" }]} />
      <main className="about-editorial">
        <header className="n-wrap about-intro">
          <span className="about-pill">About Voquarn</span>
          <h1 className="n-page-title">We make digital<br />feel <em>human.</em></h1>
          <p className="n-lead">A creative software studio building websites, apps, games and thoughtful digital products from Pakistan for the world.</p>
        </header>

        <section className="n-wrap about-feature" aria-labelledby="about-feature-title">
          <div className="about-feature-image">
            <Image src="/about-featured-blur.png" alt="A softly motion-blurred figure in a dark editorial studio" fill priority sizes="(max-width: 760px) 100vw, 52vw" />
            <div className="about-particles" aria-hidden="true">{Array.from({ length: 34 }, (_, i) => <i key={i} style={{ "--i": i } as CSSProperties} />)}</div>
          </div>
          <div className="about-feature-copy">
            <span className="about-pill">Our story</span>
            <h2 id="about-feature-title">A studio built around better ideas.</h2>
            <p>Too many digital projects looked busy but did little to support trust, clarity or growth. We created Voquarn Code to bring design, development and business thinking into one close, practical partnership.</p>
            <p>Based in <Link href="/locations/bahawalnagar">Bahawalnagar, Pakistan</Link>, we work with ambitious teams everywhere.</p>
            <div className="about-feature-foot"><span>● &nbsp;Design · Build · Grow</span><Link href="/ceo">by Moueen Togarvi ↗</Link></div>
          </div>
        </section>

        <section className="n-wrap about-story-grid" aria-label="What makes Voquarn different">
          {stories.map((story, i) => <Reveal key={story.tag} className="about-story-card" delay={i * 0.08}>
            <div className="about-story-image"><Image src={story.image} alt="" fill sizes="(max-width: 760px) 100vw, 33vw" /><span className="about-pill">{story.tag}</span></div>
            <div className="about-story-copy"><h2>{story.title}</h2><p>{story.text}</p></div>
          </Reveal>)}
        </section>

        <section className="n-wrap about-values">
          <div><span className="about-pill">How we work</span><h2>Good work starts<br />with good <em>values.</em></h2></div>
          <ol>{values.slice(0, 4).map((value, i) => <li key={value}><span>{String(i + 1).padStart(2, "0")}</span>{value}</li>)}</ol>
        </section>
        <section className="n-wrap about-stats" aria-label="Studio numbers">{stats.slice(0, 3).map(stat => <div key={stat.label}><strong>{stat.value}{stat.suffix}</strong><span>{stat.label}</span></div>)}</section>
        <section className="n-wrap about-cta"><p>Have something good in mind?</p><Link href="/contact">Let’s build it together <span>↗</span></Link><Link className="about-team-link" href="/team">Meet the team</Link></section>
      </main>
    </>
  );
}
