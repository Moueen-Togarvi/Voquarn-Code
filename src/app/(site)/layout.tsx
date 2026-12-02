import { Navbar } from "@/components/layout/navbar";
import { WhatsAppFloat } from "@/components/ui/whatsapp-float";
import { ContactNight } from "@/components/studio/contact-night";
import { siteIdentityJsonLd } from "@/lib/schema";
import { getPortfolioItems, getServices, getSiteSettings } from "@/lib/data";
import { MetaPixel } from "@/components/analytics/meta-pixel";
import { TikTokPixel } from "@/components/analytics/tiktok-pixel";

// Regenerated hourly so admin edits (site settings, testimonials) reach the
// live site without a redeploy — same ISR window used across the rest of
// the DB-backed (site) routes.
export const revalidate = 3600;

/** Header counts are decoration: a database hiccup must never break the shell. */
async function countOf(load: () => Promise<unknown[]>) {
  try {
    return (await load()).length;
  } catch {
    return undefined;
  }
}

// Site-only chrome (header, closing contact block, WhatsApp button and
// structured data). Scoped to this route group so /admin renders its own
// AdminShell instead — nothing here reaches the admin panel.
export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [settings, workCount, servicesCount] = await Promise.all([
    getSiteSettings(),
    countOf(getPortfolioItems),
    countOf(getServices),
  ]);
  const structuredData = siteIdentityJsonLd(settings);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      {/* Advertising pixels stay scoped to the public site. Google Analytics
          is loaded once globally from the root layout. */}
      <MetaPixel />
      <TikTokPixel />
      <div className="relative flex min-h-screen flex-col overflow-x-clip bg-[var(--ground)] text-[var(--ink)]">
        <Navbar workCount={workCount} servicesCount={servicesCount} />
        <main className="flex-1">{children}</main>
        <ContactNight settings={settings} />
        <WhatsAppFloat whatsapp={settings.whatsapp} />
      </div>
    </>
  );
}
