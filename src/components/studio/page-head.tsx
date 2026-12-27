import type { ReactNode } from "react";

/** Top of an inner page: the title, one short line and optional controls. */
export function PageHead({ title, intro, children }: { title: string; intro: string; children?: ReactNode }) {
  return (
    <header className="pt-10 md:pt-14">
      <h1 className="n-h1">{title}</h1>
      <p className="mt-3 max-w-xl text-lg leading-[1.7] text-[var(--ink-2)]">{intro}</p>
      {children}
    </header>
  );
}
