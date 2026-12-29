"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { PortfolioItem } from "@/lib/site-data";

export function FeaturedVideos({ items }: { items: PortfolioItem[] }) {
  const [active, setActive] = useState(0);
  const [ready, setReady] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const videos = items.filter((item) => item.videoUrl);
  const current = videos[active];

  useEffect(() => {
    if (!container.current) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  if (!current) return null;

  const changeVideo = (offset: number) => setActive((index) => (index + offset + videos.length) % videos.length);

  return (
    <div ref={container} className="overflow-hidden rounded-xl border border-[var(--line)] bg-[#111] text-white">
      <div className="relative aspect-video w-full bg-[#111]">
        {ready ? (
          <video
            key={current.slug}
            className="h-full w-full object-contain"
            aria-label={current.title}
            poster={current.imageUrl}
            controls
            autoPlay
            muted
            playsInline
            preload="metadata"
            onEnded={() => changeVideo(1)}
          >
            <source src={current.videoUrl} type="video/mp4" />
            Your browser does not support video playback.
          </video>
        ) : (
          <Image src={current.imageUrl} alt={`${current.title} video preview`} fill sizes="(min-width: 1024px) 960px, 100vw" className="object-contain" />
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
        <div>
          <p className="text-xs text-white/50">Video {active + 1} of {videos.length} · Plays next automatically</p>
          <Link href={`/portfolio/${current.slug}`} className="mt-1 inline-block font-medium hover:underline">
            {current.title} ↗
          </Link>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => changeVideo(-1)} aria-label="Previous video" className="rounded-full border border-white/30 px-4 py-2 text-sm hover:bg-white/10">← Previous</button>
          <button type="button" onClick={() => changeVideo(1)} aria-label="Next video" className="rounded-full border border-white/30 px-4 py-2 text-sm hover:bg-white/10">Next →</button>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 border-t border-white/15 px-4 py-3 sm:px-6" role="group" aria-label="Choose a video">
        {videos.map((video, index) => (
          <button
            key={video.slug}
            type="button"
            aria-pressed={active === index}
            onClick={() => setActive(index)}
            className={`rounded-full border px-3 py-1.5 text-xs transition-colors ${active === index ? "border-white bg-white text-black" : "border-white/25 text-white/70 hover:text-white"}`}
          >
            {video.title}
          </button>
        ))}
      </div>
    </div>
  );
}
