"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { useTheme } from "next-themes";
import { ArrowLeft, Moon, Sun } from "lucide-react";

const NAV = [
  { href: "/about", label: "About" },
  { href: "/portfolio", label: "Work" },
  { href: "/services", label: "Services" },
  { href: "/tools", label: "Tools" },
  { href: "/blog", label: "Blog" },
  { href: "/team", label: "Team" },
  { href: "/careers", label: "Careers" },
  { href: "/contact", label: "Contact" },
];

const subscribe = () => () => {};

function ModeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(subscribe, () => true, () => false);
  const light = mounted && resolvedTheme === "light";
  return (
    <button
      type="button"
      className="mode-btn"
      onClick={() => setTheme(light ? "dark" : "light")}
      aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
    >
      {light ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );
}

/** Slim header shared by every page. */
export function SiteHeader() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`ed-bar-wrap ${scrolled ? "scrolled" : ""}`}>
      <div className="ed-bar">
        <Link href="/" className="ed-home" aria-label="Voquarn Code, home">
          {pathname !== "/" && <ArrowLeft size={15} />}
          <Image src="/voquarn-mark.svg" alt="" width={28} height={31} className="ed-logo" />
          <span>Voquarn</span>
        </Link>
        <nav aria-label="Main menu">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <ModeToggle />
      </div>
    </header>
  );
}

/** The single content column; tools and sample demos need the full width. */
export function SiteMain({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const wide = pathname.startsWith("/tools") || pathname.startsWith("/sample") || pathname === "/contact";
  return <main className={`site-col ${wide ? "site-col--wide" : ""}`}>{children}</main>;
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
const HEIGHT = 420;
const CELL = 6;

const PERM = (() => {
  const p = Array.from({ length: 256 }, (_, i) => i);
  let s = 1337;
  for (let i = 255; i > 0; i--) {
    s = (s * 16807) % 2147483647;
    const j = s % (i + 1);
    [p[i], p[j]] = [p[j], p[i]];
  }
  return [...p, ...p];
})();
const hash = (x: number, y: number, z: number) => PERM[PERM[PERM[x & 255] + (y & 255)] + (z & 255)] / 255;
const smooth = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function noise(x: number, y: number, z: number) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
  const xf = smooth(x - xi), yf = smooth(y - yi), zf = smooth(z - zi);
  const c = (dx: number, dy: number, dz: number) => hash(xi + dx, yi + dy, zi + dz);
  return lerp(
    lerp(lerp(c(0, 0, 0), c(1, 0, 0), xf), lerp(c(0, 1, 0), c(1, 1, 0), xf), yf),
    lerp(lerp(c(0, 0, 1), c(1, 0, 1), xf), lerp(c(0, 1, 1), c(1, 1, 1), xf), yf),
    zf,
  );
}

/** Slowly drifting blue ordered-dither texture behind the top of each page. */
export function DitherField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const light = resolvedTheme === "light";
    const color = light ? [51, 97, 232] : [42, 74, 190];
    const fade = light ? [214, 220, 245] : [16, 22, 44];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let cols = 0, rows = 0, raf = 0, last = 0, visible = true;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(HEIGHT * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(w / CELL);
      rows = Math.ceil(HEIGHT / CELL);
    };

    const draw = (t: number) => {
      const z = t * 0.00006;
      ctx.clearRect(0, 0, cols * CELL, rows * CELL);
      for (let r = 0; r < rows; r++) {
        const yN = r / rows;
        const fall = Math.pow(1 - yN, 1.35);
        const shade = Math.min(1, Math.max(0, (yN - 0.12) * 2.4));
        ctx.fillStyle = `rgb(${lerp(color[0], fade[0], shade) | 0},${lerp(color[1], fade[1], shade) | 0},${lerp(color[2], fade[2], shade) | 0})`;
        for (let c = 0; c < cols; c++) {
          const px = c * CELL * 0.0021;
          const py = r * CELL * 0.0021;
          const x = px * 0.87 - py * 0.5;
          const y = px * 0.5 + py * 0.87;
          const n = noise(x + z * 5, y * 1.25 - z * 1.5, z) * 0.78 + noise(x * 3.3 + 7.1, y * 3.3 + z * 3, z * 2) * 0.22;
          const v = (n - 0.42) * 4.4 * fall + (fall - 0.5) * 0.45 + 0.2 * fall;
          if (v > BAYER[(r & 3) * 4 + (c & 3)]) ctx.fillRect(c * CELL, r * CELL, CELL - 2, CELL - 2);
        }
      }
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || now - last < 66) return;
      last = now;
      draw(now);
    };

    resize();
    draw(0);
    if (!reduce) raf = requestAnimationFrame(frame);
    const ro = new ResizeObserver(() => {
      resize();
      draw(last);
    });
    ro.observe(canvas);
    const io = new IntersectionObserver((entries) => (visible = entries[entries.length - 1].isIntersecting));
    io.observe(canvas);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [resolvedTheme]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 w-full opacity-40 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]"
      style={{ height: HEIGHT }}
    />
  );
}
