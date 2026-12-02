import type { CSSProperties } from "react";
import type { Testimonial } from "@/lib/site-data";

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

/** Client reviews as compact premium cards. */
export function ReviewRows({ reviews }: { reviews: Testimonial[] }) {
  if (!reviews.length) return null;
  return (
    <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {reviews.slice(0, 8).map((review, index) => (
        <li
          key={`${review.name}-${index}`}
          data-reveal=""
          style={{ "--reveal-delay": `${(index % 3) * 0.08}s` } as CSSProperties}
          className="group relative flex flex-col overflow-hidden rounded-[14px] border border-[rgba(18,18,18,0.1)] bg-white p-6 shadow-[0_1px_2px_rgba(18,18,18,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[rgba(18,18,18,0.2)] hover:shadow-[0_18px_40px_-18px_rgba(18,18,18,0.25)]"
        >
          <span aria-hidden="true" className="n-accent-text pointer-events-none absolute right-5 top-2 select-none font-serif text-[64px] leading-none opacity-20">
            &rdquo;
          </span>
          <figure className="flex h-full flex-col">
            <div className="mb-4 flex gap-0.5 text-[12px]" aria-label={`${review.stars} out of 5 stars`}>
              {Array.from({ length: 5 }, (_, i) => (
                <span key={i} aria-hidden="true" className={i < review.stars ? "n-accent-text" : "text-[var(--ink-3)]"}>
                  ★
                </span>
              ))}
            </div>
            <blockquote className="flex-1 text-[14.5px] leading-[1.6] tracking-[-0.005em] text-[rgba(18,18,18,0.85)]">
              &ldquo;{review.review}&rdquo;
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3 border-t border-[rgba(18,18,18,0.08)] pt-4">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-[12px] font-medium text-[var(--ground)]">
                {initials(review.name)}
              </span>
              <span className="min-w-0 text-[13px] leading-tight">
                <span className="block truncate font-semibold">{review.name}</span>
                {review.company ? <span className="block truncate text-[12px] text-[rgba(18,18,18,0.65)]">{review.company}</span> : null}
              </span>
            </figcaption>
          </figure>
        </li>
      ))}
    </ul>
  );
}
