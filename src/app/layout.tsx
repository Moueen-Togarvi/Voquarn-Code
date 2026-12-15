import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { GoogleAnalytics } from "@/components/analytics/google-analytics";
import { buildMetadata } from "@/lib/metadata";
import { ThemeProvider } from "@/components/theme-provider";
import "./globals.css";

const schibsted = localFont({
  src: [
    { path: "./fonts/Lato-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Lato-Bold.woff2", weight: "700", style: "normal" },
    { path: "./fonts/Lato-Black.woff2", weight: "900", style: "normal" },
  ],
  variable: "--font-schibsted",
  display: "swap",
});

export const metadata: Metadata = buildMetadata(
  "Voquarn Code | Web Development, Apps, Games, and AI Automation",
  "Voquarn Code builds conversion-focused websites, apps, games, and AI automation workflows for businesses in Pakistan and worldwide.",
);

// True root: html/body + theming only. Site chrome (navbar, footer, etc.)
// lives in app/(site)/layout.tsx so /admin doesn't inherit it.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${schibsted.variable} h-full scroll-smooth`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <meta name="p:domain_verify" content="4d3ac0730afd5b1c3f6d7b4393c34d21" />
        <GoogleAnalytics />
      </head>
      <body className="min-h-full bg-[var(--background)] font-sans text-[var(--foreground)]">
        <ThemeProvider attribute="class" forcedTheme="light" defaultTheme="light" enableSystem={false}>
          {children}
        </ThemeProvider>
        {process.env.VERCEL === "1" && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  );
}
