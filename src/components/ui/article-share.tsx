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
    <div className="flex gap-2">
      <button type="button" onClick={copyLink} aria-label="Copy article link" title="Copy link" className="ed-social cursor-pointer">
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Copy className="size-4" aria-hidden="true" />}
      </button>
      <button type="button" onClick={shareArticle} aria-label="Share article" title="Share" className="ed-social cursor-pointer">
        <Share2 className="size-4" aria-hidden="true" />
      </button>
      <span className="sr-only" aria-live="polite">{copied ? "Article link copied" : ""}</span>
    </div>
  );
}
