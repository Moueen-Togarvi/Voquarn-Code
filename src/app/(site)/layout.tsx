import { DitherField, SiteHeader, SiteMain } from "@/components/studio/site-chrome";
import { WhatsAppFloat } from "@/components/ui/whatsapp-float";
import { SiteFooter } from "@/components/studio/site-footer";
import { siteIdentityJsonLd } from "@/lib/schema";
import { getSiteSettings, localPreview } from "@/lib/data";
import { MetaPixel } from "@/components/analytics/meta-pixel";
import { TikTokPixel } from "@/components/analytics/tiktok-pixel";

// Site-only chrome (header, footer, WhatsApp button and
// structured data).
export default async function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await getSiteSettings();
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
        <DitherField />
        <SiteHeader />
        {localPreview ? (
          <p className="n-wrap relative z-10 pt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--ink-2)]">
            Local preview · sample content
          </p>
        ) : null}
        <SiteMain>{children}</SiteMain>
        <SiteFooter />
        <WhatsAppFloat whatsapp={settings.whatsapp} />
      </div>
    </>
  );
}
