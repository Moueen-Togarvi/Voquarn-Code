import { Reveal, RevealLines } from "@/components/studio/reveal";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { buildMetadata } from "@/lib/metadata";
import { getSiteSettings } from "@/lib/data";

const pageTitle = "Terms of Service | Voquarn Code";
const pageDescription =
  "Read the terms for using Voquarn Code services, including project scope, payments, deliverables, and client responsibilities.";
const lastUpdated = "2026-05-31";

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/terms",
);

// Regenerated hourly so an updated contact email reaches the live page
// without a redeploy.
export const revalidate = 3600;

export default async function TermsPage() {
  const site = await getSiteSettings();

  return (
    <>
      <PageStructuredData path="/terms" name={pageTitle} description={pageDescription} />
      <section className="n-wrap pb-8 pt-[88px] md:pb-10 md:pt-[104px]">
        <Reveal as="p" className="n-label mb-3" variant="fade">
          Legal
        </Reveal>
        <RevealLines as="h1" className="n-page-title max-w-[26ch]" lines={["Terms", "of service."]} />
        <Reveal className="mt-12 flex flex-col gap-2 text-[var(--ink-2)] md:mt-16 md:flex-row md:justify-between" delay={0.2}>
          <p className="n-lead max-w-xl">Please read these terms carefully before using our platform.</p>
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
          <h2>1. Acceptance of Terms</h2>
          <p>
            By accessing and using Voquarn Code (&ldquo;we&rdquo;, &ldquo;our&rdquo;, or &ldquo;us&rdquo;), you agree to be bound by these Terms of Service. If you do not agree to these terms, please do not use our services.
          </p>
        </div>
        
        <div>
          <h2>2. Services Description</h2>
          <p>
            Voquarn provides web development, app development, game development, AI integrations, and design services. The specific scope, deliverables, and timeline for any project will be agreed upon in a separate statement of work or contract.
          </p>
        </div>

        <div>
          <h2>3. Client Responsibilities</h2>
          <p>
            To ensure timely delivery, clients are expected to provide necessary materials, feedback, and approvals promptly. Delays in client responses may result in adjusted project timelines.
          </p>
        </div>

        <div>
          <h2>4. Payment Terms</h2>
          <p>
            Payments are due as outlined in the specific project agreement. Typically, this involves an upfront deposit before work begins, with subsequent milestones tied to project progress.
          </p>
        </div>

        <div>
          <h2>5. Intellectual Property</h2>
          <p>
            Upon full and final payment, the client owns the rights to the final deliverables as described in the contract. We reserve the right to display the completed work in our portfolio and marketing materials unless a non-disclosure agreement (NDA) is explicitly signed.
          </p>
        </div>

        <div>
          <h2>6. Limitation of Liability</h2>
          <p>
            Voquarn shall not be liable for any indirect, incidental, special, consequential, or punitive damages resulting from the use or inability to use our services.
          </p>
        </div>

        <div>
          <h2>7. Contact Information</h2>
          <p>
            If you have any questions about these Terms, please contact us at {site.email}.
          </p>
        </div>
          </div>
        </div>
      </section>
    </>
  );
}
