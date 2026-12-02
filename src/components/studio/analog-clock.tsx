"use client";

import { useEffect, useState } from "react";

type Props = {
  /** IANA zone. Omit for the visitor's own time. */
  timeZone?: string;
  label: string;
};

function partsFor(date: Date, timeZone?: string) {
  const fmt = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
    hour12: false,
  });
  const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
  return { h: Number(parts.hour) % 24, m: Number(parts.minute), s: Number(parts.second) };
}

/** Small analog clock with a digital readout, ticking each second. */
export function AnalogClock({ timeZone, label }: Props) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setNow(new Date());
    const first = window.setTimeout(tick, 0);
    const id = window.setInterval(tick, 1000);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, []);

  const t = now ? partsFor(now, timeZone) : null;
  const hourDeg = t ? ((t.h % 12) + t.m / 60) * 30 : 0;
  const minDeg = t ? (t.m + t.s / 60) * 6 : 0;
  const secDeg = t ? t.s * 6 : 0;
  const readout = now
    ? new Intl.DateTimeFormat("en-US", { timeZone, hour: "numeric", minute: "2-digit" }).format(now)
    : "--:--";

  return (
    <div className="flex items-center gap-4">
      <svg viewBox="0 0 64 64" className="size-14 shrink-0 md:size-16" aria-hidden="true">
        <circle cx="32" cy="32" r="30.5" fill="none" stroke="currentColor" strokeOpacity="0.25" />
        {Array.from({ length: 12 }, (_, i) => (
          <line
            key={i}
            x1="32"
            y1="4.5"
            x2="32"
            y2={i % 3 === 0 ? 9 : 7}
            stroke="currentColor"
            strokeOpacity={i % 3 === 0 ? 0.8 : 0.35}
            strokeWidth="1.2"
            transform={`rotate(${i * 30} 32 32)`}
          />
        ))}
        <line x1="32" y1="32" x2="32" y2="17" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" transform={`rotate(${hourDeg} 32 32)`} />
        <line x1="32" y1="32" x2="32" y2="10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" transform={`rotate(${minDeg} 32 32)`} />
        <line x1="32" y1="36" x2="32" y2="8" stroke="url(#clock-accent)" strokeWidth="1" strokeLinecap="round" transform={`rotate(${secDeg} 32 32)`} />
        <circle cx="32" cy="32" r="1.8" fill="currentColor" />
        <defs>
          <linearGradient id="clock-accent" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#ff5400" />
            <stop offset="1" stopColor="#7b3fe4" />
          </linearGradient>
        </defs>
      </svg>
      <div className="text-[13px] leading-snug">
        <p suppressHydrationWarning>{readout}</p>
        <p className="text-[var(--on-night-2)]">{label}</p>
      </div>
    </div>
  );
}
