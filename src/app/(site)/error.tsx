"use client";

import { useEffect } from "react";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="n-wrap flex min-h-[60svh] flex-col items-center justify-center py-24 text-center">
      <p className="n-label">Something went wrong</p>
      <h1 className="n-h2 mt-4 max-w-[14ch]">Please try that page again.</h1>
      <button type="button" onClick={() => reset()} className="n-btn mt-8">
        Try again
      </button>
    </main>
  );
}
