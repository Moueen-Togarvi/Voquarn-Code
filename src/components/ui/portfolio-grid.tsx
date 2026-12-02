"use client";

import { useState } from "react";
import Image from "next/image";
import type { PortfolioItem } from "@/lib/site-data";

type PortfolioGridProps = {
  items: PortfolioItem[];
};

const allLabel = "All";

/** Filterable grid of framed project shots with "Name / category" captions. */
export function PortfolioGrid({ items }: PortfolioGridProps) {
  const categories = [allLabel, ...new Set(items.map((item) => item.category))];
  const [activeCategory, setActiveCategory] = useState(categories[0]);

  const filteredItems =
    activeCategory === allLabel ? items : items.filter((item) => item.category === activeCategory);

  return (
    <div>
      <div role="group" aria-label="Filter by service" className="mb-10 flex flex-wrap gap-x-6 gap-y-2 border-b border-[var(--line)] pb-4 text-[14px]">
        {categories.map((category) => {
          const active = activeCategory === category;
          const count = category === allLabel ? items.length : items.filter((item) => item.category === category).length;
          return (
            <button
              key={category}
              type="button"
              aria-pressed={active}
              onClick={() => setActiveCategory(category)}
              className={`transition-colors ${active ? "text-[var(--ink)]" : "text-[var(--ink-2)] hover:text-[var(--ink)]"}`}
            >
              {category}
              <sup className="ml-0.5 text-[10px] tabular-nums">({count})</sup>
            </button>
          );
        })}
      </div>

      <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
        {filteredItems.map((item, index) => (
          <article key={item.slug} className="animate-in fade-in slide-in-from-bottom-2 duration-700" style={{ animationDelay: `${Math.min(index, 6) * 60}ms`, animationFillMode: "both" }}>
            <a href={item.liveUrl || `#${item.slug}`} {...(item.liveUrl ? { target: "_blank", rel: "noreferrer" } : {})} className="group block">
              <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] bg-[var(--night)]">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={`${item.title} preview`}
                    fill
                    sizes="(min-width: 768px) 45vw, 92vw"
                    className="object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                    unoptimized
                  />
                ) : null}
                <span className="absolute bottom-3 right-3 rounded-full bg-black/60 px-3 py-1.5 text-[12px] text-white opacity-0 backdrop-blur transition-opacity duration-300 group-hover:opacity-100">
                  {item.liveUrl ? "Visit site ↗" : "Read more ↓"}
                </span>
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-4 text-[14px]">
                <h3>
                  {item.title}
                  <span className="text-[var(--ink-2)]"> / {item.category}</span>
                </h3>
                <span className="shrink-0 text-[12px] tabular-nums text-[var(--ink-2)]">{String(index + 1).padStart(2, "0")}</span>
              </div>
            </a>
          </article>
        ))}
      </div>
    </div>
  );
}
