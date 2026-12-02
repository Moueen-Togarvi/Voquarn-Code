"use client";

import { useEffect } from "react";

const SELECTOR = "[data-reveal]:not(.is-in), [data-reveal-lines]:not(.is-in)";

/**
 * One observer for the whole page. It reveals every [data-reveal] and
 * [data-reveal-lines] element as it enters the viewport, and keeps watching
 * for elements added later (client-rendered sections, filters, pagination).
 */
export function RevealScanner() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) {
      document.querySelectorAll(SELECTOR).forEach((el) => el.classList.add("is-in"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.01 },
    );

    const scan = () => document.querySelectorAll(SELECTOR).forEach((el) => io.observe(el));
    scan();

    let queued = 0;
    const mo = new MutationObserver(() => {
      if (queued) return;
      queued = window.requestAnimationFrame(() => {
        queued = 0;
        scan();
      });
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      io.disconnect();
      mo.disconnect();
      window.cancelAnimationFrame(queued);
    };
  }, []);

  return (
    <noscript>
      <style>{"[data-reveal]{opacity:1!important;transform:none!important}.n-lines>span>span{transform:none!important}"}</style>
    </noscript>
  );
}
