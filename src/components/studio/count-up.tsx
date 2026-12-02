"use client";

import { useEffect, useRef, useState } from "react";

/** Counts from 0 to `value` once `active` turns true (or once in view when uncontrolled). */
export function CountUp({ value, suffix = "", active, duration = 1600 }: { value: number; suffix?: string; active?: boolean; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(0);
  const [inView, setInView] = useState(false);
  const started = useRef(false);
  const run = active ?? inView;

  useEffect(() => {
    if (active !== undefined || !ref.current) return;
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setInView(true);
        io.disconnect();
      }
    });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [active]);

  useEffect(() => {
    if (!run || started.current) return;
    started.current = true;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const begin = performance.now();
    const tick = (now: number) => {
      const t = reduce ? 1 : Math.min(1, (now - begin) / duration);
      setDisplay(Math.round(value * (1 - Math.pow(1 - t, 4))));
      if (t < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [run, value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      <span className="sr-only">
        {value}
        {suffix}
      </span>
      <span aria-hidden="true">
        {display}
        {suffix}
      </span>
    </span>
  );
}
