"use client";

import { useEffect, useState } from "react";

/**
 * Mouse outline with a travelling dot and a "Scroll" label. Fades out once the
 * visitor has scrolled about 40% of the viewport.
 */
export function ScrollHint({ className, label = "Scroll" }: { className?: string; label?: string }) {
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      setHidden(window.scrollY > window.innerHeight * 0.4);
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(check);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none flex flex-col items-center gap-2 text-[11px] tracking-[0.08em] text-[var(--ink-2)] transition-opacity duration-500 ${hidden ? "opacity-0" : "opacity-100"} ${className ?? ""}`}
    >
      <span className="relative block h-9 w-[22px] rounded-full border border-current">
        <span className="n-scroll-dot absolute left-1/2 top-1.5 block h-2 w-[3px] -translate-x-1/2 rounded-full bg-[image:var(--accent-gradient)]" />
      </span>
      <span className="uppercase">{label}</span>
    </div>
  );
}
