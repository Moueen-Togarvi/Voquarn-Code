import type { CSSProperties } from "react";
import type { FaqItem } from "@/lib/site-data";

/** FAQ as full-width disclosure rows. Native <details>, so it works without JS. */
export function FaqRows({ items }: { items: FaqItem[] }) {
  return (
    <ul className="border-b border-[var(--line)]">
      {items.map((item, index) => (
        <li key={item.question} data-reveal="" style={{ "--reveal-delay": `${Math.min(index, 6) * 0.05}s` } as CSSProperties}>
          <details className="group border-t border-[var(--line)] [&_summary::-webkit-details-marker]:hidden">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 md:py-7">
              <h3 className="n-h4 max-w-3xl">{item.question}</h3>
              <span
                aria-hidden="true"
                className="relative mt-2 size-4 shrink-0 before:absolute before:left-0 before:top-1/2 before:h-px before:w-4 before:bg-current after:absolute after:left-1/2 after:top-0 after:h-4 after:w-px after:bg-current after:transition-transform after:duration-500 group-open:after:scale-y-0"
              />
            </summary>
            <div className="n-body max-w-3xl pb-7 pr-10 text-[var(--ink-2)]">{item.answer}</div>
          </details>
        </li>
      ))}
    </ul>
  );
}
