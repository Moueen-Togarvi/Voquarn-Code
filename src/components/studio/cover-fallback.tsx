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
    <div className={`absolute inset-0 overflow-hidden bg-[var(--night)] [container-type:size] ${className}`}>
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 60% at 60% 100%, rgba(123,63,228,0.55), transparent 70%), radial-gradient(50% 50% at 25% 100%, rgba(255,84,0,0.32), transparent 70%)",
        }}
      />
      {serial ? <p className="absolute left-[6%] top-[7%] text-[clamp(9px,4cqw,12px)] tabular-nums text-[var(--on-night-2)]">{serial}</p> : null}
      {category ? <p className="absolute right-[6%] top-[7%] max-w-[62%] truncate text-[clamp(9px,4cqw,12px)] text-[var(--on-night-2)]">{category}</p> : null}
      <p style={{ fontSize: `min(${Math.min(10, 148 / label.length)}cqw, 18cqh, 3.2rem)` }} className="absolute inset-x-[6%] top-[43%] -translate-y-1/2 font-medium leading-[0.95] tracking-[-0.045em] text-[var(--on-night)]">
        {label}
      </p>
      <div aria-hidden="true" className="absolute inset-x-[6%] top-[66%] h-px bg-[image:var(--accent-gradient)] opacity-80" />
      {readTime ? <p className="absolute bottom-[7%] right-[6%] text-[clamp(9px,4cqw,12px)] text-[var(--on-night-2)]">{readTime}</p> : null}
      <p className="absolute bottom-[7%] left-[6%] text-[clamp(9px,4cqw,12px)] text-[var(--on-night-2)]">Journal</p>
    </div>
  );
}
