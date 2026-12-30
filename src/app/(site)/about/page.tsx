import Image from "next/image";
import Link from "next/link";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { buildMetadata } from "@/lib/metadata";
import { getSiteSettings } from "@/lib/data";
import { values } from "@/lib/site-data";
import { GamesSpotlight } from "@/components/studio/games-spotlight";

const title = "About Voquarn Code | Software Studio in Bahawalnagar, Pakistan";
const description = "Discover how Moueen Togarvi founded Voquarn Code in Bahawalnagar to help businesses go digital with practical, affordable software.";
export const metadata = buildMetadata(title, description, "/about");
const photos = [
  ["build-digital", "Build Digital poster with a dimensional crystal sphere"],
  ["build-with-us", "Build With Us poster with sculptural white tiles"],
  ["connecting-ideas", "Voquarn Code communications poster"],
] as const;

export default async function AboutPage() {
  const site = await getSiteSettings();
  const facts = [
    ["Based in", site.location],
    ["We build", "Websites, apps, games, SaaS and motion graphics"],
    ["We work with", "Clients in Pakistan and worldwide"],
    ["We reply", "Within a few hours, Monday to Saturday"],
  ];

  return (
    <div className="n-wrap">
      <PageStructuredData path="/about" name={title} description={description} type="AboutPage"
        breadcrumbs={[{ name: "Home", path: "/" }, { name: "About", path: "/about" }]} />
      <header className="pt-10 md:pt-14">
        <h1 className="n-h1">About</h1>
        <p className="mt-6 text-[clamp(1.4rem,2.4vw,1.75rem)] leading-[1.45] tracking-[-0.035em] text-[var(--ink-2)]">
          From Bahawalnagar, a small town in Pakistan, Moueen Togarvi{" "}
          <span
            className="group relative mx-[.1em] inline-block size-[1.55em] overflow-visible rounded-full border-2 border-[var(--ink)] align-[-.4em] outline-offset-4"
            role="img"
            aria-label="Portrait of Moueen Togarvi"
            tabIndex={0}
            style={{ position: "relative", display: "inline-block", width: "1.55em", height: "1.55em" }}
          >
            <Image src="/images/team/moueen-togarvi.png" alt="" fill sizes="44px" className="rounded-full object-cover object-[center_23%]" />
            <span className="pointer-events-none absolute bottom-[calc(100%+11px)] left-1/2 z-10 w-max -translate-x-1/2 translate-y-1 rounded-full bg-[#e9e9e6] px-3 py-2 text-xs font-semibold leading-none tracking-normal text-[#1b1b19] opacity-0 shadow-lg transition-all group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100" aria-hidden="true">Building from Bahawalnagar</span>
          </span>{" "}
          began as a solo software engineer.{" "}
          <strong className="font-medium text-[var(--ink)]">He believed businesses should be able to go digital without a huge investment.</strong>{" "}
          One project at a time, that idea grew into Voquarn Code, building practical websites, apps and software for ambitious businesses.
        </p>
        <div className="mt-6"><GamesSpotlight /></div>
      </header>

      <div className="ed-rail !mt-10">
        {photos.map(([name, alt], index) => (
          <span key={name} className="ed-shot !mb-0 !aspect-[4/5] w-[240px] flex-none">
            <Image src={`/images/about-posters/${name}.webp`} alt={alt} fill sizes="240px" priority={index < 3} />
          </span>
        ))}
      </div>
      <p className="mt-2 text-xs text-[var(--ink-2)]">Original digital studies.</p>

      <section className="ed-section !mt-12">
        <h2 className="n-h2">In short</h2>
        <dl className="ed-groups">
          {facts.map(([label, value]) => (
            <div key={label} className="ed-group !py-3.5">
              <dt className="text-[var(--ink-2)]">{label}</dt>
              <dd className="font-medium">{label === "Based in" ? <Link className="n-link" href="/locations/bahawalnagar">{value}</Link> : value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="ed-section !mt-14">
        <h2 className="n-h2">What we care about</h2>
        <div className="ed-chips mt-5">
          {values.map((value) => (
            <span key={value} className="ed-chip">{value}</span>
          ))}
        </div>
        <p className="mt-8 flex flex-wrap gap-6 text-sm">
          <Link href="/team" className="n-link">Meet the team →</Link>
          <Link href="/portfolio" className="n-link">See our work →</Link>
        </p>
      </section>
    </div>
  );
}
