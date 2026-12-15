import Link from "next/link";
import type { SiteSettings } from "@/lib/data";
import { AnalogClock } from "./analog-clock";
import { Btn } from "./buttons";
import { RevealLines, Reveal } from "./reveal";

const footerLinks = [
  { href: "/about", label: "About" },
  { href: "/portfolio", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/blog", label: "Blog" },
  { href: "/team", label: "Team" },
  { href: "/faq", label: "FAQ" },
  { href: "/locations/bahawalnagar", label: "Bahawalnagar" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

/**
 * Night block that closes every page: the contact pitch, two live clocks,
 * a glowing planet horizon and the footer bar.
 */
export function ContactNight({ settings, headline = ["So, what's", "the idea?"] }: { settings: SiteSettings; headline?: string[] }) {
  const tel = settings.phone.replace(/\s+/g, "");
  return (
    <footer data-nav-theme="dark" className="n-night relative overflow-hidden">
      <div className="n-wrap relative z-10 pt-24 md:pt-36">
        <div className="grid gap-12 text-center md:grid-cols-12 md:gap-8 md:text-left">
          <div className="flex flex-col items-center gap-8 md:col-span-3 md:items-start">
            <p className="n-label">Contact</p>
            <div className="flex flex-col items-start gap-6 text-left text-[var(--on-night)]">
              <AnalogClock label="Your time" />
              <AnalogClock timeZone="Asia/Karachi" label="Bahawalnagar, Pakistan" />
            </div>
          </div>

          <div className="md:col-span-9">
            <RevealLines as="h2" className="n-h2" lines={headline} />

            <Reveal className="mt-12 grid gap-8 border-t border-[var(--night-line)] pt-6 sm:grid-cols-3 md:mt-16">
              <div>
                <p className="n-label">Write</p>
                <a href={`mailto:${settings.email}`} className="n-link mt-2 text-[clamp(1.1rem,1.6vw,1.4rem)] tracking-[-0.02em]">
                  {settings.email}
                </a>
              </div>
              <div>
                <p className="n-label">Call</p>
                <a href={`tel:${tel}`} className="n-link mt-2 text-[clamp(1.1rem,1.6vw,1.4rem)] tracking-[-0.02em]">
                  {settings.phone}
                </a>
              </div>
              <div>
                <p className="n-label">WhatsApp</p>
                <a
                  href={`https://wa.me/${settings.whatsapp}`}
                  target="_blank"
                  rel="noreferrer"
                  className="n-link mt-2 text-[clamp(1.1rem,1.6vw,1.4rem)] tracking-[-0.02em]"
                >
                  Message us
                </a>
              </div>
            </Reveal>

            <Reveal className="mt-10 flex flex-wrap items-center justify-center gap-6 md:justify-start" delay={0.1}>
              <Btn href="/contact" tone="light">
                Start a project
              </Btn>
              <p className="text-[13px] text-[var(--on-night-2)]">We usually reply within hours</p>
            </Reveal>
          </div>
        </div>
      </div>

      {/* Planet horizon. */}
      <div aria-hidden="true" className="relative h-[34vw] min-h-[220px] max-h-[460px]">
        <div
          className="absolute left-1/2 top-[38%] h-[200vw] w-[200vw] -translate-x-1/2 rounded-full md:top-[30%] md:h-[170vw] md:w-[170vw]"
          style={{
            background: "radial-gradient(closest-side, #050409 97%, rgba(5,4,9,0) 100%)",
            boxShadow:
              "0 -1px 0 0 rgba(255,190,230,0.7), 0 -6px 26px 2px rgba(214,96,160,0.55), 0 -30px 90px 18px rgba(123,63,228,0.45), 0 -70px 200px 60px rgba(255,84,0,0.12)",
          }}
        />
      </div>

      <div className="n-wrap relative z-10 -mt-16 pb-8 md:-mt-24">
        <div className="flex flex-col gap-5 border-t border-[var(--night-line)] pt-6 text-[12px] text-[var(--on-night-2)] items-center text-center lg:flex-row lg:items-center lg:justify-between lg:text-left">
          <p>
            © {new Date().getFullYear()} Voquarn Code, {settings.location}
          </p>
          <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-5 gap-y-2 lg:justify-start">
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href} className="transition-colors hover:text-[var(--on-night)]">
                {link.label}
              </Link>
            ))}
            <Link href="/terms" className="transition-colors hover:text-[var(--on-night)]">
              Terms
            </Link>
            <Link href="/privacy" className="transition-colors hover:text-[var(--on-night)]">
              Privacy
            </Link>
          </nav>
          <div className="flex flex-wrap justify-center gap-5">
            <a href={settings.socials.linkedin} target="_blank" rel="noreferrer" className="transition-colors hover:text-[var(--on-night)]">
              LinkedIn
            </a>
            <a href={settings.socials.instagram} target="_blank" rel="noreferrer" className="transition-colors hover:text-[var(--on-night)]">
              Instagram
            </a>
            <a href={settings.socials.facebook} target="_blank" rel="noreferrer" className="transition-colors hover:text-[var(--on-night)]">
              Facebook
            </a>
            <a href="https://voquarn.itch.io" target="_blank" rel="noreferrer" className="transition-colors hover:text-[var(--on-night)]">
              itch.io
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
