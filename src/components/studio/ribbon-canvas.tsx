"use client";

import { useEffect, useRef, useState } from "react";

type Point = { x: number; y: number; vx: number; vy: number; rx: number; ry: number };

const COUNT = 320;

type XY = { x: number; y: number };

/**
 * Resting shape: a flat line that runs in from the left, throws one big
 * loop-the-loop, dips into a rounded valley, curls a smaller loop and then
 * runs flat off the right edge. Built as a dense polyline, then resampled
 * to evenly spaced points so the rope physics stays even along its length.
 */
function restShape(width: number, height: number, narrow: boolean): XY[] {
  const y0 = height * (narrow ? 0.56 : 0.66);
  const R = narrow ? Math.min(height * 0.075, width * 0.1) : Math.min(height * 0.12, width * 0.062);
  const pts: XY[] = [];
  const line = (x1: number, x2: number, y: number) => {
    for (let x = x1; x <= x2; x += 4) pts.push({ x, y });
  };
  // Circle traced from its bottom point, counter-clockwise on screen.
  const loop = (cx: number, r: number) => {
    for (let t = 0; t <= 1; t += 0.004) {
      const a = Math.PI / 2 - t * Math.PI * 2;
      pts.push({ x: cx + Math.cos(a) * r * 1.0 + t * r * 0.9, y: y0 - r + Math.sin(a) * r });
    }
  };
  // Half circle hanging below the line.
  const dip = (x1: number, r: number) => {
    for (let t = 0; t <= 1; t += 0.006) {
      const a = Math.PI - t * Math.PI;
      pts.push({ x: x1 + r + Math.cos(a) * r, y: y0 + Math.sin(a) * r * 1.15 });
    }
  };

  const start = -width * 0.03;
  const x1 = width * (narrow ? 0.34 : 0.5);
  line(start, x1, y0);
  loop(x1, R);
  const afterLoop = x1 + R * 0.9;
  line(afterLoop, afterLoop + R * 1.2, y0);
  const d1 = afterLoop + R * 1.2;
  dip(d1, R * 0.95);
  const afterDip = d1 + R * 1.9;
  line(afterDip, afterDip + R * 1.0, y0);
  const x3 = afterDip + R * 1.0;
  loop(x3, R * 0.6);
  line(x3 + R * 0.54, width * 1.04, y0);

  // Resample by arc length.
  const lengths = [0];
  for (let i = 1; i < pts.length; i++) {
    lengths.push(lengths[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  }
  const total = lengths[lengths.length - 1];
  const out: XY[] = [];
  let j = 1;
  for (let i = 0; i < COUNT; i++) {
    const target = (i / (COUNT - 1)) * total;
    while (j < lengths.length - 1 && lengths[j] < target) j++;
    const seg = lengths[j] - lengths[j - 1] || 1;
    const f = Math.min(1, Math.max(0, (target - lengths[j - 1]) / seg));
    out.push({ x: pts[j - 1].x + (pts[j].x - pts[j - 1].x) * f, y: pts[j - 1].y + (pts[j].y - pts[j - 1].y) * f });
  }
  return out;
}

/**
 * Full-bleed gradient ribbon behind the hero headline. It draws itself in from
 * the left, idles with a slow drift, and bends toward the pointer while the
 * visitor clicks and holds, then springs back on release.
 */
export function RibbonCanvas({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hint, setHint] = useState<{ x: number; y: number; visible: boolean }>({ x: 0, y: 0, visible: false });
  const [holding, setHolding] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let narrow = false;
    let points: Point[] = [];
    let frame = 0;
    let visible = true;
    let start = performance.now();
    const pointer = { x: 0, y: 0, down: false, strength: 0 };

    const build = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      narrow = width < 768;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const previous = points;
      points = restShape(width, height, narrow).map(({ x: rx, y: ry }, i) => {
        const old = previous[i];
        return old ? { ...old, rx, ry } : { x: rx, y: ry, vx: 0, vy: 0, rx, ry };
      });
    };

    const draw = (reveal: number) => {
      ctx.clearRect(0, 0, width, height);
      const last = Math.max(2, Math.floor(reveal * (COUNT - 1)));
      const thickness = Math.max(10, Math.min(22, width * 0.0115));

      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      gradient.addColorStop(0, "#e2643a");
      gradient.addColorStop(0.45, "#b0558e");
      gradient.addColorStop(1, "#7b3fe4");

      const trace = () => {
        ctx.beginPath();
        ctx.moveTo(points[0].x, points[0].y);
        for (let i = 1; i < last; i++) {
          const mx = (points[i].x + points[i + 1].x) / 2;
          const my = (points[i].y + points[i + 1].y) / 2;
          ctx.quadraticCurveTo(points[i].x, points[i].y, mx, my);
        }
        ctx.lineTo(points[last].x, points[last].y);
      };

      ctx.lineCap = "round";
      ctx.lineJoin = "round";

      // Soft violet shadow under the ribbon.
      ctx.save();
      ctx.translate(0, thickness * 0.45);
      ctx.globalAlpha = 0.12;
      ctx.filter = `blur(${Math.round(thickness * 0.55)}px)`;
      ctx.strokeStyle = "#6b3ac9";
      ctx.lineWidth = thickness;
      trace();
      ctx.stroke();
      ctx.restore();

      ctx.strokeStyle = gradient;
      ctx.lineWidth = thickness;
      trace();
      ctx.stroke();


    };

    const step = (now: number) => {
      frame = 0;
      const elapsed = (now - start) / 1000;
      const reveal = Math.min(1, elapsed / 1.6);
      const eased = 1 - Math.pow(1 - reveal, 3);

      pointer.strength += ((pointer.down ? 1 : 0) - pointer.strength) * 0.08;
      const radius = Math.max(160, width * 0.2);

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const drift = Math.sin(elapsed * 0.7 + i * 0.05) * (narrow ? 1.5 : 2.5);
        let ax = (p.rx - p.x) * 0.045;
        let ay = (p.ry + drift - p.y) * 0.045;

        if (pointer.strength > 0.01) {
          const dx = pointer.x - p.x;
          const dy = pointer.y - p.y;
          const dist = Math.hypot(dx, dy);
          if (dist < radius * 1.6) {
            const falloff = Math.exp(-(dist * dist) / (2 * radius * radius * 0.35));
            ax += dx * 0.09 * falloff * pointer.strength;
            ay += dy * 0.09 * falloff * pointer.strength;
          }
        }

        // Pull toward neighbours so the band stays smooth like a rope.
        const prev = points[i - 1];
        const next = points[i + 1];
        if (prev && next) {
          ax += ((prev.x + next.x) / 2 - p.x) * 0.06;
          ay += ((prev.y + next.y) / 2 - p.y) * 0.06;
        }

        p.vx = (p.vx + ax) * 0.84;
        p.vy = (p.vy + ay) * 0.84;
        p.x += p.vx;
        p.y += p.vy;
      }

      draw(eased);
      if (visible) frame = window.requestAnimationFrame(step);
    };

    build();

    if (reduce) {
      draw(1);
    } else {
      frame = window.requestAnimationFrame(step);
    }

    const resize = () => {
      build();
      if (reduce) draw(1);
    };

    const local = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      return { x: event.clientX - rect.left, y: event.clientY - rect.top };
    };

    const onDown = (event: PointerEvent) => {
      const { x, y } = local(event);
      pointer.x = x;
      pointer.y = y;
      pointer.down = true;
      setHolding(true);
    };
    const onMove = (event: PointerEvent) => {
      const { x, y } = local(event);
      pointer.x = x;
      pointer.y = y;
      if (event.pointerType === "mouse") setHint({ x, y, visible: true });
    };
    const onUp = () => {
      pointer.down = false;
      setHolding(false);
    };
    const onLeave = () => {
      pointer.down = false;
      setHolding(false);
      setHint((h) => ({ ...h, visible: false }));
    };

    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && document.visibilityState === "visible";
      if (visible && !frame && !reduce) frame = window.requestAnimationFrame(step);
    });
    io.observe(canvas);

    const onVisibility = () => {
      const was = visible;
      visible = document.visibilityState === "visible";
      if (visible && !was && !frame && !reduce) {
        start = performance.now() - 2000;
        frame = window.requestAnimationFrame(step);
      }
    };

    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("pointercancel", onUp);

    return () => {
      window.cancelAnimationFrame(frame);
      io.disconnect();
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("pointercancel", onUp);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`touch-pan-y select-none ${holding ? "cursor-grabbing" : "cursor-grab"} ${className ?? ""}`}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 hidden whitespace-nowrap text-[12px] leading-tight text-[var(--ink)] transition-opacity duration-300 md:block"
        style={{
          transform: `translate3d(${hint.x + 18}px, ${hint.y + 14}px, 0)`,
          opacity: hint.visible && !holding ? 1 : 0,
        }}
      >
        Click
        <br />
        and hold
      </span>
    </>
  );
}
