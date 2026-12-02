import type { CSSProperties } from "react";
import Link from "next/link";
import { Btn } from "./buttons";
import { RevealLines } from "./reveal";
import { RibbonCanvas } from "./ribbon-canvas";
import { ScrollHint } from "./scroll-hint";

/**
 * Sticky hero: the headline over a full-bleed, draggable gradient ribbon.
 * The wordmark section that follows scrolls up over it.
 */
export function HomeHero() {
  return (
    <section className="sticky top-0 h-svh min-h-[560px] overflow-hidden bg-[var(--ground)] motion-reduce:relative" data-nav-theme="light">
      <RibbonCanvas className="absolute inset-0 h-full w-full" />

      <div className="n-load pointer-events-none absolute inset-x-0 bottom-8 z-10 hidden justify-center lg:flex" style={{ "--load-delay": "1.2s" } as CSSProperties}>
        <ScrollHint />
      </div>

      <div className="pointer-events-none relative z-10 flex h-full flex-col justify-between">
        <div className="n-wrap pt-[max(104px,23svh)] md:pt-[120px]">
          <RevealLines
            as="h1"
            onLoad
            className="n-h1 max-w-[12ch]"
            lines={["Games, websites", "and AI, built."]}
          />
        </div>

        <div className="n-wrap grid gap-6 pb-8 md:grid-cols-12 md:items-end md:gap-8 md:pb-12">
          <p
            className="n-load n-lead max-w-[30ch] text-[var(--ink)] md:col-span-5"
            style={{ "--load-delay": "0.7s" } as CSSProperties}
            data-speakable
          >
            Voquarn Code is a Pakistan-based studio for game development, websites, mobile apps, SaaS and AI automation,
            serving businesses locally and worldwide.
          </p>
          <div
            className="n-load pointer-events-auto flex items-center gap-7 md:col-span-7 md:justify-end"
            style={{ "--load-delay": "0.85s" } as CSSProperties}
          >
            <Btn href="/contact">Start a project</Btn>
            <Link href="#portfolio" className="n-link text-[14px]">
              See the work <span aria-hidden="true" className="n-arrow">↓</span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
