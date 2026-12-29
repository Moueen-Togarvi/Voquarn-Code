"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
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
    <div ref={container} className="mx-auto max-w-[840px]">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-[var(--line)] bg-[#111]">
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
      <div className="mt-3 flex items-center justify-center gap-3" role="group" aria-label="Video navigation">
        <button type="button" onClick={() => changeVideo(-1)} aria-label="Previous video" className="flex size-11 items-center justify-center rounded-full border border-current bg-transparent opacity-75 transition-opacity hover:opacity-100"><ArrowLeft size={19} strokeWidth={1.8} aria-hidden="true" /></button>
        <button type="button" onClick={() => changeVideo(1)} aria-label="Next video" className="flex size-11 items-center justify-center rounded-full border border-current bg-transparent opacity-75 transition-opacity hover:opacity-100"><ArrowRight size={19} strokeWidth={1.8} aria-hidden="true" /></button>
      </div>
    </div>
  );
}
