"use client";

import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";

export function ArticleShare({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this article link", url);
    }
  }

  async function shareArticle() {
    if (navigator.share) {
      await navigator.share({ title, url });
      return;
    }
    await copyLink();
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[3px] border border-[var(--line)] px-3 text-[13px] text-[var(--ink)] transition-colors hover:border-[var(--ink)]"
      >
        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        {copied ? "Copied" : "Copy"}
      </button>
      <button
        type="button"
        onClick={shareArticle}
        className="inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-[3px] bg-[var(--ink)] px-3 text-[13px] text-[var(--ground)] transition-colors duration-500 hover:bg-[var(--accent-from)]"
      >
        <Share2 className="h-4 w-4" aria-hidden="true" />
        Share
      </button>
      <span className="sr-only" aria-live="polite">{copied ? "Article link copied" : ""}</span>
    </div>
  );
}
