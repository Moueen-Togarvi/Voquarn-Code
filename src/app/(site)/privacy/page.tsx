import { Reveal, RevealLines } from "@/components/studio/reveal";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { buildMetadata } from "@/lib/metadata";
import { getSiteSettings } from "@/lib/data";

const pageTitle = "Privacy Policy | Voquarn Code";
const pageDescription =
  "Read how Voquarn Code handles project inquiries, contact details, website analytics, and personal information.";
const lastUpdated = "2026-05-31";

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/privacy",
);

// Regenerated hourly so an updated contact email reaches the live page
// without a redeploy.
export const revalidate = 3600;

export default async function PrivacyPage() {
  const site = await getSiteSettings();

  return (
    <>
      <PageStructuredData path="/privacy" name={pageTitle} description={pageDescription} />
      <section className="n-wrap pb-8 pt-[88px] md:pb-10 md:pt-[104px]">
        <Reveal as="p" className="n-label mb-3" variant="fade">
          Legal
        </Reveal>
        <RevealLines as="h1" className="n-page-title max-w-[26ch]" lines={["Privacy", "policy."]} />
        <Reveal className="mt-12 flex flex-col gap-2 text-[var(--ink-2)] md:mt-16 md:flex-row md:justify-between" delay={0.2}>
          <p className="n-lead max-w-xl">We respect your privacy and are committed to protecting it.</p>
          <p className="text-[13px]">
            Last updated{" "}
            {new Date(lastUpdated).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
          </p>
        </Reveal>
      </section>

      <section className="border-t border-[var(--line)] py-10 md:py-14">
        <div className="n-wrap grid md:grid-cols-12">
          <div className="n-prose md:col-span-8 md:col-start-4 [&>div:first-child>h2]:mt-0">
        <div>
          <h2>1. Information We Collect</h2>
          <p>
            We collect information that you provide directly to us, such as when you fill out a contact form, request a quote, or communicate with us via email or WhatsApp. This may include your name, email address, phone number, and project details.
          </p>
        </div>
        
        <div>
          <h2>2. How We Use Your Information</h2>
          <p>
            We use the information we collect to:
          </p>
          <ul>
            <li>Respond to your inquiries and provide customer support</li>
            <li>Send you project updates, proposals, and invoices</li>
            <li>Improve our website and services</li>
            <li>Send occasional marketing communications (if you have opted in)</li>
          </ul>
        </div>

        <div>
          <h2>3. Data Sharing and Security</h2>
          <p>
            We do not sell or rent your personal information to third parties. We may share data with trusted service providers who assist us in operating our business (such as hosting providers or payment processors), under strict confidentiality agreements.
          </p>
        </div>

        <div>
          <h2>4. Cookies and Tracking</h2>
          <p>
            Our website may use cookies and similar tracking technologies, including Meta Pixel and TikTok Pixel, to analyze traffic, measure ad performance, and improve user experience. You can control cookies through your browser settings.
          </p>
        </div>

        <div>
          <h2>5. Your Rights</h2>
          <p>
            You have the right to request access to, correction of, or deletion of your personal data. Please contact us if you wish to exercise these rights.
          </p>
        </div>

        <div>
          <h2>6. Changes to This Policy</h2>
          <p>
            We may update this Privacy Policy from time to time. Any changes will be posted on this page with an updated revision date.
          </p>
        </div>

        <div>
          <h2>7. Contact Us</h2>
          <p>
            If you have any questions or concerns about our privacy practices, please contact us at {site.email}.
          </p>
        </div>
          </div>
        </div>
      </section>
    </>
  );
}
