import { getFaqItems, getServices } from "@/lib/data";
import { startingPrice } from "@/lib/discovery";
import { buildMetadata } from "@/lib/metadata";
import { faqJsonLd } from "@/lib/schema";
import { JsonLd } from "@/components/seo/json-ld";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { PageIntro, Section } from "@/components/studio/page-intro";
import { FaqRows } from "@/components/studio/faq-rows";
import { ULink } from "@/components/studio/buttons";

const description = "Compare Voquarn Code starting prices in PKR and USD, project timelines, support and communication before requesting a quote.";
export const metadata = buildMetadata("Project pricing, timelines and support | Voquarn Code", description, "/faq");
export const revalidate = 3600;

export default async function Questions() {
  const [items, services] = await Promise.all([getFaqItems(), getServices()]);
  return <>
    <PageStructuredData name="FAQ" path="/faq" description={description} />
    {items.length > 0 && <JsonLd data={faqJsonLd(items)} />}
    <PageIntro eyebrow="FAQ" title={["Planning a project"]} intro={description} />
    <Section>
      <h2 className="n-h3 mb-8">What does each service cost?</h2>
      {services.map(s => <div className="grid gap-3 border-t border-[var(--line)] py-5 md:grid-cols-2" key={s.id}>
        <div><ULink href={"/services/" + s.id}>{s.title}</ULink></div>
        <p>{startingPrice(s)}</p>
      </div>)}
    </Section>
    <Section><h2 className="n-h3 mb-8">Working with Voquarn Code</h2><FaqRows items={items} /></Section>
  </>;
}
