import Image from "next/image";
import Link from "next/link";

const footerLinks = [
  { href: "/faq", label: "FAQ" },
  { href: "/terms", label: "Terms" },
  { href: "/privacy", label: "Privacy" },
  { href: "/contact", label: "Contact" },
];

export function SiteFooter() {
  return (
    <footer className="ed-foot">
      <div className="ed-cta-box">
        <p className="mx-auto mb-4 max-w-md text-xl font-semibold leading-snug">
          Have a project in mind or need a build team? Let’s jump on a quick call.
        </p>
        <Link href="/contact" className="ed-book">Start a project</Link>
      </div>

      <div className="ed-scene ed-scene--crystal">
        <div className="ed-crystal-art">
          <Image
            src="/footer-crystal-voquarn-white-wide.png"
            alt="Voquarn logo formed from crystal tiles above softly fading pixel particles"
            fill
            sizes="(min-width: 1200px) 1200px, 100vw"
            className="ed-crystal-orb"
          />
          <Image
            src="/footer-crystal-voquarn-white-wide.png"
            alt=""
            aria-hidden="true"
            fill
            sizes="(min-width: 1200px) 1200px, 100vw"
            className="ed-crystal-particles"
          />
        </div>
        <div className="ed-scene-bar">
          <p>© {new Date().getFullYear()} Voquarn Code. All rights reserved.</p>
          <div>
            {footerLinks.map((link) => (
              <Link key={link.href} href={link.href}>{link.label}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
