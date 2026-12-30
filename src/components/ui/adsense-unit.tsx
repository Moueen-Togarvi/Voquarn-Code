"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

const client = "ca-pub-7268684816149327";
const slot = "8473990881";

declare global {
  interface Window {
    adsbygoogle?: Record<string, never>[];
  }
}

export function AdSenseUnit({ placement }: { placement: string }) {
  const root = useRef<HTMLElement>(null);
  const initialized = useRef(false);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    const element = root.current;
    if (!element) return;
    if (!("IntersectionObserver" in window)) {
      setNearViewport(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry?.isIntersecting) {
        setNearViewport(true);
        observer.disconnect();
      }
    }, { rootMargin: "500px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!nearViewport || initialized.current) return;
    initialized.current = true;
    (window.adsbygoogle = window.adsbygoogle || []).push({});
  }, [nearViewport]);

  return (
    <aside ref={root} className="voquarn-ad-placement mx-auto my-10 w-full max-w-[728px] px-4" aria-label="Advertisement" data-ad-placement={placement}>
      {nearViewport ? (
        <Script
          id="voquarn-adsense"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}`}
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
      ) : null}
      <p className="mb-2 text-center text-[11px] text-[var(--ink-2)]">Advertisement</p>
      <ins
        className="adsbygoogle"
        style={{ display: "block", width: "100%", height: 100 }}
        data-ad-client={client}
        data-ad-slot={slot}
        data-ad-format="horizontal"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
