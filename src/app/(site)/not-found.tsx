import type React from "react";
import type { Metadata } from "next";
import { Btn, ULink } from "@/components/studio/buttons";

export const metadata: Metadata = {
  title: "Page Not Found | Voquarn Code",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <section className="n-wrap flex min-h-[80svh] flex-col justify-end pb-20 pt-36 md:pb-28">
      <p className="n-label mb-6">404</p>
      <h1 className="n-h1 n-lines n-lines--load max-w-[12ch]">
        <span style={{ "--i": 0 } as React.CSSProperties}>
          <span>This page</span>
        </span>
        <span style={{ "--i": 1 } as React.CSSProperties}>
          <span>wandered off.</span>
        </span>
      </h1>
      <div className="mt-12 flex flex-col gap-8 md:mt-16 md:flex-row md:items-end md:justify-between">
        <p className="n-lead max-w-md text-[var(--ink-2)]">
          The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back on track.
        </p>
        <div className="flex items-center gap-7">
          <Btn href="/">Go home</Btn>
          <ULink href="/contact">Contact us</ULink>
        </div>
      </div>
    </section>
  );
}
