"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MessageCircleMore } from "lucide-react";

type NavbarProps = {
  workCount?: number;
  servicesCount?: number;
};

const HEADER_PROBE_Y = 36;

/**
 * Full-width studio header. Text links with small counts, a "Let's talk" call
 * to action with the accent square, and automatic light text whenever the
 * header sits over a section marked data-nav-theme="dark".
 */
export function Navbar({ workCount, servicesCount }: NavbarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [onDark, setOnDark] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const links = [
    { href: "/about", label: "About" },
    { href: "/portfolio", label: "Work", count: workCount },
    { href: "/team", label: "Team" },
    { href: "/services", label: "Services", count: servicesCount },
    { href: "/blog", label: "Blog" },
    { href: "/careers", label: "Careers" },
  ];

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      setScrolled(window.scrollY > 8);
      let dark = false;
      document.querySelectorAll<HTMLElement>("[data-nav-theme]").forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= HEADER_PROBE_Y && rect.bottom >= HEADER_PROBE_Y) {
          dark = el.dataset.navTheme === "dark";
        }
      });
      setOnDark(dark);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };
    check();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // Sticky sections flip their own theme while scrolling, so also re-check
    // when attributes change.
    const mo = new MutationObserver(onScroll);
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["data-nav-theme"] });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      mo.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [pathname]);

  useEffect(() => {
    document.documentElement.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [isOpen]);

  const dark = onDark && !isOpen;
  const tone = dark ? "text-[var(--on-night)]" : "text-[var(--ink)]";
  const veil = scrolled && !isOpen ? (dark ? "bg-[rgba(5,4,9,0.55)]" : "bg-[rgba(241,240,236,0.78)]") : "bg-transparent";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-500 ${tone}`}>
      <div className={`absolute inset-0 -z-10 backdrop-blur-md transition-[background-color,opacity] duration-500 ${veil} ${scrolled && !isOpen ? "opacity-100" : "opacity-0"}`} />
      <div className="n-wrap flex h-[72px] items-center justify-between md:h-[84px]">
        <Link href="/" aria-label="Voquarn Code, home" className="relative shrink-0" onClick={() => setIsOpen(false)}>
          <Image
            src="/nav-logo.png"
            alt="Voquarn Code"
            width={356}
            height={204}
            sizes="80px"
            priority
            className={`h-10 w-auto object-contain transition-[filter] duration-500 md:h-11 ${dark ? "brightness-0 invert" : ""}`}
          />
        </Link>

        <nav aria-label="Main menu" className="hidden items-center gap-7 lg:flex xl:gap-8">
          {links.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`group relative text-[14px] tracking-[-0.01em] transition-opacity ${active ? "opacity-100" : "opacity-75 hover:opacity-100"}`}
              >
                {item.label}
                {typeof item.count === "number" && item.count > 0 ? (
                  <sup className="ml-0.5 text-[10px] tabular-nums opacity-70">({item.count})</sup>
                ) : null}
                <span
                  aria-hidden="true"
                  className={`absolute -bottom-1 left-0 h-px w-full origin-left bg-current transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
                />
              </Link>
            );
          })}
          <Link href="/contact" className="inline-flex items-center gap-2.5 text-[14px] font-medium tracking-[-0.01em]">
            <MessageCircleMore className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
            Let&rsquo;s talk
          </Link>
        </nav>

        <button
          type="button"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          className="relative -mr-2 inline-flex size-11 items-center justify-center lg:hidden"
          onClick={() => setIsOpen((open) => !open)}
        >
          <span className="relative block h-3 w-6">
            <span className={`absolute left-0 h-px w-6 bg-current transition-transform duration-500 ${isOpen ? "top-1.5 rotate-45" : "top-0"}`} />
            <span className={`absolute left-0 h-px w-6 bg-current transition-transform duration-500 ${isOpen ? "top-1.5 -rotate-45" : "top-3"}`} />
          </span>
        </button>
      </div>

      <div
        id="mobile-menu"
        className={`fixed inset-0 top-0 -z-20 flex flex-col bg-[var(--ground)] pt-[72px] transition-[opacity,visibility] duration-500 lg:hidden ${isOpen ? "visible opacity-100" : "invisible opacity-0"}`}
      >
        <nav aria-label="Mobile menu" className="n-wrap flex flex-1 flex-col justify-center gap-1">
          {[...links, { href: "/contact", label: "Let’s talk" }].map((item, index) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setIsOpen(false)}
              className="n-h3 flex items-baseline gap-2 py-1.5 text-[var(--ink)] transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
              style={{
                transitionDelay: isOpen ? `${80 + index * 50}ms` : "0ms",
                transform: isOpen ? "none" : "translateY(16px)",
                opacity: isOpen ? 1 : 0,
              }}
            >
              {item.label}
              {"count" in item && typeof item.count === "number" && item.count > 0 ? (
                <sup className="text-[13px] tracking-normal text-[var(--ink-2)]">({item.count})</sup>
              ) : null}
            </Link>
          ))}
        </nav>
        <div className="n-wrap pb-8">
          <div className="n-rule" />
          <p className="n-label mt-4">Websites, apps, games and AI, built in Pakistan for the world.</p>
        </div>
      </div>
    </header>
  );
}
