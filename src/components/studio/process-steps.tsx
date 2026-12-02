import type { CSSProperties } from "react";

export type Step = { title: string; body: string };

/** Numbered process columns under a gradient rule. */
export function ProcessSteps({
  steps,
  label = "How a project runs",
}: {
  steps: Step[];
  label?: string;
}) {
  return (
    <div>
      <div className="n-rule origin-left" data-reveal="fade" />
      <p className="n-label mt-5">{label}</p>
      <div className="relative mt-10">
        <ol className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4 lg:gap-8">
          {steps.map((step, index) => (
            <li
              key={step.title}
              data-reveal=""
              style={{ "--reveal-delay": `${index * 0.08}s` } as CSSProperties}
            >
              <p className="n-accent-text text-[13px] font-medium tabular-nums">
                {index + 1}
              </p>
              <h3 className="mt-4 text-[1.15rem] font-medium tracking-[-0.02em]">
                {step.title}
              </h3>
              <p className="n-body mt-2 max-w-[26ch] text-[var(--ink-2)]">
                {step.body}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
