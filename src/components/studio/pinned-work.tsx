"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import type { PortfolioItem } from "@/lib/site-data";
import { range, useScrollProgress } from "./use-scroll-progress";

/**
 * Pinned black section: one framed project at a time, swapped by scroll.
 * Height scales with the number of projects so each gets a similar dwell.
 */
export function PinnedWork({
  items,
  id,
}: {
  items: PortfolioItem[];
  id?: string;
}) {
  const ref = useRef<HTMLElement>(null);
  const p = useScrollProgress(ref);
  const list = items.filter((item) => item.imageUrl).slice(0, 12);
  const count = list.length;
  if (!count) return null;

  const position = range(p, 0.04, 0.96) * count;
  const active = Math.min(count - 1, Math.floor(position));
  const current = list[active];
  const enter = range(p, 0, 0.06);
  const sid = id ?? "work";
  const pid = `${sid}-pinned`;

  return (
    <div id={sid}>
      {/* Mobile: plain stacked cards, no scroll pinning. */}
      <section
        aria-label="Recent work"
        data-nav-theme="dark"
        className="bg-black py-14 text-[var(--on-night)] md:hidden"
      >
        <div className="n-wrap">
          <div className="flex items-baseline justify-between gap-6">
            <h2 className="text-[13px]">Recent work</h2>
            <Link
              href="/portfolio"
              className="n-link n-link--accent text-[13px]"
            >
              All work, by service
            </Link>
          </div>
          <ul className="mt-6 grid gap-6">
            {list.map((item, index) => (
              <li key={item.slug}>
                <Link
                  href={item.liveUrl || "/portfolio"}
                  {...(item.liveUrl
                    ? { target: "_blank", rel: "noreferrer" }
                    : {})}
                  className="group block"
                >
                  <div className="relative aspect-[16/10] overflow-hidden rounded-[6px] bg-black ring-1 ring-white/10">
                    <Image
                      src={item.imageUrl}
                      alt={`${item.title} preview`}
                      fill
                      sizes="92vw"
                      className="object-cover"
                      unoptimized
                      loading={index < 1 ? "eager" : "lazy"}
                    />
                  </div>
                  <div className="mt-3 flex items-baseline justify-between gap-4 border-b border-white/10 pb-3 text-[13px]">
                    <p className="min-w-0 truncate">
                      <span>{item.title}</span>
                      <span className="text-[var(--on-night-2)]">
                        {" "}
                        / {item.category}
                      </span>
                    </p>
                    <span className="shrink-0 text-[var(--on-night-2)]">
                      {item.liveUrl ? "Visit ↗" : "View →"}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        ref={ref}
        id={pid}
        aria-label="Recent work"
        data-nav-theme="dark"
        className="relative hidden bg-black text-[var(--on-night)] md:block"
        style={{ height: `calc(100svh + ${count} * var(--work-step))` }}
      >
        <style>{`#${pid}{--work-step:62svh}#${pid} .work-stage{container-type:size}#${pid} .work-frame{aspect-ratio:16/10;width:min(100%,calc(100cqh*1.6))}`}</style>
        <div className="sticky top-0 flex h-svh flex-col overflow-hidden">
          <div className="n-wrap flex shrink-0 items-baseline justify-between gap-6 pt-[100px]">
            <h2 className="text-[13px]">Recent work</h2>
            <Link
              href="/portfolio"
              className="n-link n-link--accent text-[13px]"
            >
              All work, by service
            </Link>
          </div>

          <div className="work-stage n-wrap flex min-h-0 flex-1 items-center justify-center py-6">
            <Link
              href={current.liveUrl || "/portfolio"}
              {...(current.liveUrl
                ? { target: "_blank", rel: "noreferrer" }
                : {})}
              className="work-frame group relative block overflow-hidden rounded-[4px] bg-black ring-1 ring-white/10"
              style={{ transform: `scale(${0.94 + enter * 0.06})` }}
              aria-label={`${current.title}, ${current.category}`}
            >
              {list.map((item, index) => {
                const shown = index === active;
                return (
                  <div
                    key={item.slug}
                    className="absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                    style={{
                      opacity: shown ? 1 : 0,
                      transform: shown
                        ? "scale(1)"
                        : index < active
                          ? "scale(0.97)"
                          : "scale(1.05)",
                    }}
                    aria-hidden={!shown}
                  >
                    <Image
                      src={item.imageUrl}
                      alt={`${item.title} preview`}
                      fill
                      sizes="(min-width: 768px) 80vw, 92vw"
                      className="object-contain transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                      unoptimized
                      loading={index < 2 ? "eager" : "lazy"}
                    />
                  </div>
                );
              })}
              <span className="pointer-events-none absolute bottom-4 right-4 rounded-full bg-black/60 px-3 py-1.5 text-[12px] opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
                {current.liveUrl ? "Visit site ↗" : "See project →"}
              </span>
            </Link>
          </div>

          <div className="n-wrap shrink-0 pb-8">
            <div className="mb-4 h-px w-full bg-white/10">
              <div
                className="h-px origin-left bg-[image:var(--accent-gradient)]"
                style={{ transform: `scaleX(${range(p, 0.04, 0.96)})` }}
              />
            </div>
            <div className="flex items-baseline justify-between gap-6 text-[13px]">
              <p aria-live="polite">
                <span className="text-[var(--on-night)]">{current.title}</span>
                <span className="text-[var(--on-night-2)]">
                  {" "}
                  / {current.category}
                </span>
              </p>
              <p className="flex items-center gap-4 tabular-nums text-[var(--on-night-2)]">
                <span
                  className="hidden items-center gap-1.5 transition-opacity duration-500 sm:inline-flex"
                  style={{ opacity: active < count - 1 ? 1 : 0 }}
                  aria-hidden="true"
                >
                  Scroll{" "}
                  <span className="inline-block motion-safe:animate-bounce">
                    ↓
                  </span>
                </span>
                <span>
                  {active + 1} of {count}
                </span>
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
