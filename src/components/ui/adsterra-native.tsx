"use client";

import { useEffect, useRef } from "react";

const containerId = "container-813eb9f22efefbd7953cb13b652c335c";

export function AdsterraNative({ placement }: { placement: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const host = root.current;
    if (!host) return;

    const container = document.createElement("div");
    container.id = containerId;
    const script = document.createElement("script");
    script.async = true;
    script.fetchPriority = "high";
    script.dataset.cfasync = "false";
    script.src = "https://bauval.org/21/813eb9f22efefbd7953cb13b652c335c";
    // Adsterra looks up its container while the zone script is initialising.
    // Append the target first; appending the script first is a race and can
    // leave an apparently healthy but permanently empty ad slot.
    host.append(container, script);

    return () => {
      script.remove();
      container.remove();
    };
  }, [placement]);

  return (
    <section
      className="n-wrap my-8"
      aria-label="Advertisement"
      data-ad-placement={placement}
    >
      <p className="mb-2 text-xs text-[var(--ink-2)]">Advertisement</p>
      <div ref={root} />
    </section>
  );
}
