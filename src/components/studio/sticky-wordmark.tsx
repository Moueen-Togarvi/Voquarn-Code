"use client";

import { useEffect, useRef, useState } from "react";
import type { Stat } from "@/lib/site-data";
import { CountUp } from "./count-up";
import { easeInOut, easeOut, range } from "./use-scroll-progress";

type Props = {
  stats: Stat[];
  leftLabel: string;
  rightLabel: string;
  word?: string;
};

/**
 * Tall scroll section that overlaps the sticky hero. As it scrolls, night
 * falls over the hero, a glowing horizon rises, the wordmark surfaces and the
 * studio stats count up.
 */
export function StickyWordmark({ stats, leftLabel, rightLabel, word = "voquarn" }: Props) {
  const ref = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const [statsActive, setStatsActive] = useState(false);

  // Scroll drives CSS variables directly (no React re-render per frame), so the
  // animation stays on the compositor and never blocks the main thread.
  useEffect(() => {
    const section = ref.current;
    const sticky = stickyRef.current;
    if (!section || !sticky) return;

    let frame = 0;
    let lastP = -1;
    let theme = "";
    let active = false;

    const apply = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      // Skip all work while the section is far off-screen.
      if (rect.bottom < -vh || rect.top > vh * 2) return;
      const travel = rect.height - vh;
      const p = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : 0;
      if (Math.abs(p - lastP) < 0.0004) return;
      lastP = p;

      const night = easeOut(range(p, 0.08, 0.24));
      const circle = easeInOut(range(p, 0.68, 0.88));
      const statsIn = easeOut(range(p, 0.48, 0.62));
      const st = section.style;
      st.setProperty("--sw-p", p.toFixed(4));
      st.setProperty("--sw-night", night.toFixed(4));
      st.setProperty("--sw-horizon", easeOut(range(p, 0.14, 0.34)).toFixed(4));
      st.setProperty("--sw-mark", easeOut(range(p, 0.2, 0.42)).toFixed(4));
      st.setProperty("--sw-labels", easeOut(range(p, 0.4, 0.52)).toFixed(4));
      st.setProperty("--sw-stats", statsIn.toFixed(4));
      st.setProperty("--sw-circle", circle.toFixed(4));
      // Once the circle has filled the screen the (cream) overlay is hidden so the
      // next section, tucked beneath, shows through with no empty scroll gap.
      st.setProperty("--sw-vis", night > 0 && circle < 1 ? "1" : "0");
      // The sticky hero underneath would otherwise peek out below the next
      // section once the overlay is gone, so hide it after the reveal.
      const hero = section.previousElementSibling as HTMLElement | null;
      if (hero) {
        const hidden = circle >= 1 ? "hidden" : "";
        if (hero.style.visibility !== hidden) hero.style.visibility = hidden;
      }

      const nextTheme = night > 0.5 && circle < 0.5 ? "dark" : "light";
      if (nextTheme !== theme) {
        theme = nextTheme;
        sticky.dataset.navTheme = nextTheme;
      }
      const nextActive = statsIn > 0.2;
      if (nextActive !== active) {
        active = nextActive;
        setStatsActive(nextActive);
      }
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  const maskStop = "calc(var(--sw-mark) * 45%)";
  const mask = `linear-gradient(0deg, transparent 0%, #000 ${maskStop}, #000 100%)`;

  return (
    <section
      ref={ref}
      aria-label="About the studio"
      className="pointer-events-none relative z-10 -mt-[100svh] h-[250svh] md:h-[290svh]"
      style={
        {
          "--sw-p": 0,
          "--sw-night": 0,
          "--sw-horizon": 0,
          "--sw-mark": 0,
          "--sw-labels": 0,
          "--sw-stats": 0,
          "--sw-circle": 0,
          "--sw-vis": 0,
        } as React.CSSProperties
      }
    >
      <div
        ref={stickyRef}
        className="sticky top-0 h-svh overflow-hidden"
        data-nav-theme="light"
        style={{ opacity: "var(--sw-vis)" }}
      >
        {/* Night falls over the hero. */}
        <div className="absolute inset-0 bg-[var(--night)] will-change-[opacity]" style={{ opacity: "var(--sw-night)" }} />

        <div className="absolute inset-0">
          {/* Violet glow rising behind the wordmark. */}
          <div
            className="absolute inset-x-0 bottom-0 h-[70%] will-change-transform"
            style={{
              opacity: "var(--sw-horizon)",
              transform: "translate3d(0, calc((1 - var(--sw-horizon)) * 18%), 0)",
              background:
                "radial-gradient(60% 55% at 50% 72%, rgba(123,63,228,0.42) 0%, rgba(123,63,228,0.14) 38%, transparent 70%)",
            }}
          />
          {/* Horizon line. */}
          <div
            className="absolute inset-x-0 top-[61%] h-px will-change-transform md:top-[60%]"
            style={{
              opacity: "var(--sw-horizon)",
              transform: "scaleX(calc(0.3 + var(--sw-horizon) * 0.7))",
              background: "var(--accent-gradient)",
              boxShadow: "0 0 18px 2px rgba(255,84,0,0.35), 0 0 60px 6px rgba(123,63,228,0.35)",
            }}
          />
          <div
            className="absolute inset-x-0 top-[61%] h-[40%] md:top-[60%]"
            style={{ background: "linear-gradient(180deg, rgba(5,4,9,0.0), var(--night) 60%)", opacity: "var(--sw-horizon)" }}
          />

          {/* Wordmark. */}
          <div className="absolute inset-x-0 top-[61%] -translate-y-full md:top-[60%]">
            <p
              aria-hidden="true"
              className="select-none text-center font-semibold leading-[0.8] tracking-[-0.07em] text-[var(--on-night)] will-change-transform"
              style={{
                fontSize: "clamp(5rem, 23vw, 22rem)",
                opacity: "calc(0.9 * var(--sw-mark))",
                transform: "translate3d(0, calc((1 - var(--sw-mark)) * 22%), 0)",
                maskImage: mask,
                WebkitMaskImage: mask,
                textShadow: "0 0 80px rgba(123,63,228,0.35)",
              }}
            >
              {word}
            </p>
          </div>

          {/* Scroll progress rail with a "keep scrolling" cue until the stats land. */}
          <div
            aria-hidden="true"
            className="absolute right-5 top-1/2 flex -translate-y-1/2 flex-col items-center gap-3 md:right-8"
            style={{ opacity: "calc(var(--sw-night) * (1 - var(--sw-stats) * 0.6))" }}
          >
            <div className="relative h-28 w-px overflow-hidden bg-white/15 md:h-40">
              <div
                className="absolute inset-x-0 top-0 h-full origin-top bg-[image:linear-gradient(180deg,#ff5400,#7b3fe4)] will-change-transform"
                style={{ transform: "scaleY(var(--sw-p))" }}
              />
            </div>
            <span
              className="text-[10px] uppercase tracking-[0.18em] text-[var(--on-night-2)] [writing-mode:vertical-rl]"
              style={{ opacity: "calc(1 - var(--sw-stats))" }}
            >
              Keep scrolling
            </span>
          </div>

          {/* Corner labels. */}
          <div
            className="n-wrap absolute inset-x-0 top-24 flex items-start justify-between gap-6 text-[13px] text-[var(--on-night)] md:top-28"
            style={{ opacity: "var(--sw-labels)", transform: "translate3d(0, calc((1 - var(--sw-labels)) * 12px), 0)" }}
          >
            <p>{leftLabel}</p>
            <p className="text-right">{rightLabel}</p>
          </div>

          {/* Stats. */}
          {stats.length ? (
            <div
              className={`n-wrap absolute inset-x-0 bottom-8 md:bottom-12 ${statsActive ? "pointer-events-auto" : ""}`}
              style={{ opacity: "var(--sw-stats)", transform: "translate3d(0, calc((1 - var(--sw-stats)) * 24px), 0)" }}
            >
              <dl className="ml-auto grid max-w-3xl auto-cols-fr grid-flow-col gap-4 md:gap-8">
                {stats.slice(0, 3).map((stat) => (
                  <div key={stat.label} className="flex flex-col-reverse justify-end border-t border-[var(--night-line)] pt-3">
                    <dt className="mt-2 text-[12px] text-[var(--on-night-2)] md:text-[13px]">{stat.label}</dt>
                    <dd className="text-[clamp(1.6rem,3vw,2.4rem)] font-medium leading-none tracking-[-0.04em] text-[var(--on-night)]">
                      <CountUp value={stat.value} suffix={stat.suffix} active={statsActive} />
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          ) : null}
        </div>

        {/* Circle reveal into the next (light) section. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[var(--ground)] will-change-[clip-path]"
          style={{
            clipPath: "circle(calc(var(--sw-circle) * 75%) at 50% 50%)",
            WebkitClipPath: "circle(calc(var(--sw-circle) * 75%) at 50% 50%)",
          }}
        />
      </div>
    </section>
  );
}
