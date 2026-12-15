"use client";

import { useEffect } from "react";

export default function AdminError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="admin-light flex min-h-dvh flex-col items-center justify-center bg-[var(--background)] px-6 text-center">
      <p className="text-sm text-[var(--muted)]">Admin area unavailable</p>
      <button type="button" onClick={() => reset()} className="mt-5 rounded-lg bg-[#ff5400] px-4 py-2 text-sm font-medium text-white">
        Try again
      </button>
    </main>
  );
}
