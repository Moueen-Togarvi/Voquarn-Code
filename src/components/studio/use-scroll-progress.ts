"use client";

import { useEffect, useState, type RefObject } from "react";

/**
 * Scroll progress (0..1) through a tall section: 0 when its top reaches the top
 * of the viewport, 1 when its bottom reaches the bottom. Drives the sticky,
 * scroll-scrubbed sections without an animation library.
 */
export function useScrollProgress(ref: RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const travel = rect.height - window.innerHeight;
      const value = travel > 0 ? Math.min(1, Math.max(0, -rect.top / travel)) : rect.top <= 0 ? 1 : 0;
      setProgress((previous) => (Math.abs(previous - value) > 0.0005 ? value : previous));
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [ref]);

  return progress;
}

/** Maps `value` from [start, end] onto [0, 1], clamped. */
export function range(value: number, start: number, end: number) {
  if (end === start) return value >= end ? 1 : 0;
  return Math.min(1, Math.max(0, (value - start) / (end - start)));
}

export function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOut(t: number) {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}
