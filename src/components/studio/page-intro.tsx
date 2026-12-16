import type { ReactNode } from "react";
import { Reveal, RevealLines } from "./reveal";

type Props = {
  eyebrow: string;
  title: ReactNode[];
  intro?: ReactNode;
  chips?: { href: string; label: string }[];
  children?: ReactNode;
  /** Render the title as the page's h1 (default) or as an h2. */
  as?: "h1" | "h2";
};

/** Inner-page header: label, big multi-line headline, anchor chips and intro. */
export function PageIntro({ eyebrow, title, intro, chips, children, as = "h1" }: Props) {
  return (
    <section className="n-wrap pb-8 pt-[88px] md:pb-10 md:pt-[104px]">
      <Reveal as="p" className="n-label mb-3" variant="fade">
        {eyebrow}
      </Reveal>
      <RevealLines as={as} lines={title} className="n-page-title max-w-[26ch]" />
      <div className="mt-5 flex flex-col gap-4 md:mt-6 md:flex-row md:items-end md:justify-between">
        {intro ? (
          <Reveal className="n-lead max-w-xl text-[var(--ink-2)]" delay={0.2}>
            {intro}
          </Reveal>
        ) : (
          <span />
        )}
        {chips?.length ? (
          <Reveal as="nav" aria-label="On this page" className="flex max-w-xl flex-wrap gap-x-5 gap-y-2 text-[13px] md:justify-end" delay={0.3}>
            {chips.map((chip) => (
              <a key={chip.href} href={chip.href} className="text-[var(--ink-2)] transition-colors hover:text-[var(--ink)]">
                {chip.label}
              </a>
            ))}
          </Reveal>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** Section wrapper with a label and generous vertical rhythm. */
export function Section({
  id,
  label,
  children,
  className,
  border = true,
}: {
  id?: string;
  label?: ReactNode;
  children: ReactNode;
  className?: string;
  border?: boolean;
}) {
  return (
    <section id={id} className={`${border ? "border-t border-[var(--line)]" : ""} py-10 md:py-14 ${className ?? ""}`}>
      <div className="n-wrap">
        {label ? (
          <Reveal as="p" className="n-label mb-5 md:mb-7" variant="fade">
            {label}
          </Reveal>
        ) : null}
        {children}
      </div>
    </section>
  );
}
