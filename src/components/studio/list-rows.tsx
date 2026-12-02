import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";

export type ListRow = {
  title: string;
  description?: ReactNode;
  href?: string;
  external?: boolean;
  meta?: ReactNode;
};

type Props = {
  rows: ListRow[];
  size?: "lg" | "md";
  /** Optional label shown in a left column beside the rows on wide screens. */
  label?: ReactNode;
  className?: string;
  headingLevel?: "h2" | "h3";
};

/**
 * Full-width rows with a big title, a short description and an optional
 * arrow. Each row draws an accent rule across its top edge on hover.
 */
export function ListRows({ rows, size = "md", label, className, headingLevel = "h3" }: Props) {
  const Heading = headingLevel;
  const list = (
    <ul className="border-b border-[var(--line)]">
      {rows.map((row, index) => {
        const inner = (
          <>
            <span
              aria-hidden="true"
              className="absolute inset-x-0 top-[-1px] h-px origin-left scale-x-0 bg-[image:var(--accent-gradient)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
            />
            <div className="min-w-0 md:col-span-6">
              {row.meta ? <p className="n-label mb-2">{row.meta}</p> : null}
              <Heading
                className={`${size === "lg" ? "n-h3" : "n-h4 md:text-[clamp(1.4rem,2vw,2rem)] md:tracking-[-0.035em]"} transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${row.href ? "group-hover:translate-x-2" : ""}`}
              >
                {row.title}
              </Heading>
            </div>
            {row.description ? (
              <div className="n-body text-[var(--ink-2)] md:col-span-5 md:pt-2">{row.description}</div>
            ) : null}
            {row.href ? (
              <span
                aria-hidden="true"
                className="absolute right-0 top-6 text-lg text-[var(--ink-2)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--ink)] md:static md:col-span-1 md:justify-self-end md:pt-2"
              >
                ↗
              </span>
            ) : null}
          </>
        );
        const rowClass = `group relative grid gap-3 border-t border-[var(--line)] ${size === "lg" ? "py-7 md:py-9" : "py-6 md:py-7"} pr-8 md:grid-cols-12 md:gap-8 md:pr-0`;
        return (
          <li key={`${row.title}-${index}`} data-reveal="" style={{ "--reveal-delay": `${Math.min(index, 6) * 0.05}s` } as CSSProperties}>
            {row.href ? (
              row.external ? (
                <a href={row.href} target="_blank" rel="noreferrer" className={rowClass}>
                  {inner}
                </a>
              ) : (
                <Link href={row.href} className={rowClass}>
                  {inner}
                </Link>
              )
            ) : (
              <div className={rowClass}>{inner}</div>
            )}
          </li>
        );
      })}
    </ul>
  );

  if (!label) return <div className={className}>{list}</div>;

  return (
    <div className={`grid gap-6 md:grid-cols-12 md:gap-8 ${className ?? ""}`}>
      <div className="md:col-span-3">
        <div className="n-label md:sticky md:top-28">{label}</div>
      </div>
      <div className="md:col-span-9">{list}</div>
    </div>
  );
}
