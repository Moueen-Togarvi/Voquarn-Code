/**
 * Stand-in cover for posts without an image: the glowing night gradient, the
 * first two words of the title set large, an inset accent rule and small
 * corner labels (serial number, category, read time).
 */
export function CoverFallback({
  title,
  serial,
  category,
  readTime,
  className = "",
}: {
  title: string;
  serial?: string;
  category?: string;
  readTime?: string;
  className?: string;
}) {
  const label = title.trim().split(/\s+/).slice(0, 2).join(" ");
  return (
    <div className={`absolute inset-0 overflow-hidden bg-[var(--night)] ${className}`}>
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 60% at 60% 100%, rgba(123,63,228,0.55), transparent 70%), radial-gradient(50% 50% at 25% 100%, rgba(255,84,0,0.32), transparent 70%)",
        }}
      />
      {serial ? <p className="absolute left-4 top-4 text-[11px] tabular-nums text-[var(--on-night-2)]">{serial}</p> : null}
      {category ? <p className="absolute right-4 top-4 text-[11px] text-[var(--on-night-2)]">{category}</p> : null}
      <p className="absolute inset-x-[6%] bottom-[44%] text-[clamp(1.3rem,2.8vw,2.4rem)] font-medium leading-[0.95] tracking-[-0.045em] text-[var(--on-night)]">
        {label}
      </p>
      <div aria-hidden="true" className="absolute inset-x-[6%] top-[66%] h-px bg-[image:var(--accent-gradient)] opacity-80" />
      {readTime ? <p className="absolute bottom-4 right-4 text-[11px] text-[var(--on-night-2)]">{readTime}</p> : null}
      <p className="absolute bottom-4 left-4 text-[11px] text-[var(--on-night-2)]">Journal</p>
    </div>
  );
}
