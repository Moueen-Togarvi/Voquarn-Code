"use client";

import Image from "next/image";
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
    <div ref={container} className="mx-auto max-w-[840px] overflow-hidden rounded-xl border border-[var(--line)] bg-[#111] text-white">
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
      <div className="flex items-center justify-center gap-3 px-4 py-3" role="group" aria-label="Video navigation">
        <button type="button" onClick={() => changeVideo(-1)} aria-label="Previous video" className="rounded-full border border-white/30 px-5 py-2 text-lg leading-none hover:bg-white/10">←</button>
        <button type="button" onClick={() => changeVideo(1)} aria-label="Next video" className="rounded-full border border-white/30 px-5 py-2 text-lg leading-none hover:bg-white/10">→</button>
      </div>
    </div>
  );
}
