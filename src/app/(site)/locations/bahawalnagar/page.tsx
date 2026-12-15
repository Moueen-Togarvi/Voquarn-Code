import { getSiteSettings } from "@/lib/data";
import { buildMetadata } from "@/lib/metadata";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { PageIntro, Section } from "@/components/studio/page-intro";
import { ULink, Btn } from "@/components/studio/buttons";
import { SUITES } from "@/lib/suites";

const path = "/locations/bahawalnagar";
const description = "Voquarn Code builds websites, online stores and business software in Bahawalnagar, Punjab. Discuss a local project or arrange a remote consultation.";
export const metadata = buildMetadata("Web development in Bahawalnagar | Voquarn Code", description, path);
export const revalidate = 3600;

export default async function Location() {
  const site = await getSiteSettings();
  return <>
    <PageStructuredData name="Bahawalnagar" path={path} description={description} />
    <PageIntro eyebrow={site.location} title={["Web development", "in Bahawalnagar"]} intro={description}>
      <div className="mt-10 flex flex-wrap items-center gap-6">
        <Btn href="/contact">Discuss your project</Btn>
        <a className="n-link" href={"tel:" + site.phone.replace(/[^+0-9]/g,"")}>{site.phone}</a>
        <a className="n-link" href={"mailto:" + site.email}>{site.email}</a>
      </div>
    </PageIntro>
    <Section>
      <div className="grid gap-12 md:grid-cols-2">
        <div className="space-y-6">
          <h2 className="n-h3">How do customers reach you?</h2>
          <p className="n-body">For a shop taking orders on WhatsApp, start with a catalogue, delivery area and a clear enquiry button. If you also sell in person, plan how stock changes at checkout before connecting an online store.</p>
          <div className="flex flex-wrap gap-6"><ULink href="/services/web-dev">Website packages</ULink><ULink href="/services/ecommerce">Online stores</ULink></div>
        </div>
        <div><h2 className="n-h3 mb-6">Industry software</h2>
          {SUITES.map(s => <div key={s.id} className="border-t border-[var(--line)] py-4"><ULink href={"/solutions/" + s.slug}>{s.title}</ULink></div>)}
        </div>
      </div>
    </Section>
  </>;
}
