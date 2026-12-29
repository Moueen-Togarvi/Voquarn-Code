"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { PortfolioItem } from "@/lib/site-data";

const ALL = "All";

/** Two-column project list with a category switch. */
export function PortfolioGrid({ items }: { items: PortfolioItem[] }) {
  const categories = [ALL, ...new Set(items.map((item) => item.category))];
  const [active, setActive] = useState<string>(ALL);
  const shown = active === ALL ? items : items.filter((item) => item.category === active);

  return (
    <>
      {categories.length > 2 ? (
        <div role="group" aria-label="Filter by service" className="ed-seg portfolio-filters mt-8">
          {categories.map((category) => (
            <button key={category} type="button" aria-pressed={active === category} onClick={() => setActive(category)}>
              {category}
            </button>
          ))}
        </div>
      ) : null}

      <div className="mt-5 grid gap-x-5 gap-y-9 sm:grid-cols-2">
        {shown.map((item) => (
          <article key={item.slug} id={item.slug} className="ed-hl scroll-mt-28">
            <Link href={`/portfolio/${item.slug}`}>
              <span className="ed-shot block">
                {item.imageUrl ? (
                  <Image src={item.imageUrl} alt={`${item.title} preview`} fill sizes="(min-width: 640px) 380px, 92vw" />
                ) : null}
                {item.videoUrl ? <span className="absolute bottom-3 right-3 z-10 rounded-full bg-black/75 px-3 py-1.5 text-xs text-white">▶ Watch video</span> : null}
              </span>
              <h2 className="font-medium">{item.title}</h2>
            </Link>
            <p className="mt-1 line-clamp-2 text-sm text-[var(--ink-2)]">{item.outcome || item.summary}</p>
            <p className="mt-2 flex items-center justify-between gap-4 text-xs text-[var(--ink-2)]">
              {item.category}
              {item.liveUrl ? (
                <a href={item.liveUrl} target="_blank" rel="noreferrer" aria-label={`Open ${item.title} live`} className="n-link">
                  Live ↗
                </a>
              ) : null}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}
