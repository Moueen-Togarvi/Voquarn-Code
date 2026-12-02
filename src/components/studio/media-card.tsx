/**
 * Typographic night card used where a project shot would sit: an index
 * number, a large label and the accent glow rising from below.
 */
export function MediaCard({ index, label, caption }: { index: number; label: string; caption?: string }) {
  return (
    <div className="group relative aspect-[4/3] overflow-hidden rounded-[4px] bg-[var(--night)] text-[var(--on-night)]">
      <div
        aria-hidden="true"
        className="absolute inset-x-[-20%] bottom-[-45%] h-[90%] rounded-[50%] transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[6%]"
        style={{
          background: "radial-gradient(closest-side, rgba(123,63,228,0.55), rgba(194,80,138,0.25) 55%, transparent 75%)",
        }}
      />
      <div aria-hidden="true" className="absolute inset-x-0 top-[68%] h-px bg-[image:var(--accent-gradient)] opacity-80 shadow-[0_0_24px_2px_rgba(255,84,0,0.35)]" />
      <p className="absolute left-5 top-5 text-[12px] tabular-nums text-[var(--on-night-2)]">{String(index).padStart(2, "0")}</p>
      <p
        aria-hidden="true"
        className="absolute inset-x-5 top-[68%] -translate-y-full pb-2 text-[clamp(1.8rem,3.6vw,3.2rem)] font-semibold leading-[0.9] tracking-[-0.06em] opacity-90"
      >
        {label}
      </p>
      {caption ? <p className="absolute bottom-5 left-5 right-5 text-[12px] text-[var(--on-night-2)]">{caption}</p> : null}
    </div>
  );
}
