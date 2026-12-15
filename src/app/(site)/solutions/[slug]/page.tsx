import { notFound } from "next/navigation";
import Image from "next/image";
import { SUITES } from "@/lib/suites";
import { PageIntro, Section } from "@/components/studio/page-intro";
import { Btn, ULink } from "@/components/studio/buttons";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { buildMetadata } from "@/lib/metadata";
import { getService } from "@/lib/data";
import { startingPrice } from "@/lib/discovery";

type Props = { params: Promise<{ slug: string }> };
export const revalidate = 3600;
export const dynamicParams = false;
export const generateStaticParams = () => SUITES.map(({slug}) => ({slug}));

async function findSuite({params}: Props) {
  const {slug} = await params;
  return SUITES.find(s => s.slug === slug) ?? notFound();
}

export async function generateMetadata(props: Props) {
  const s = await findSuite(props);
  return buildMetadata(s.title + " in Pakistan | Voquarn Code", s.description, "/solutions/" + s.slug);
}

export default async function Solution(props: Props) {
  const s = await findSuite(props);
  const crm = await getService("crm-systems");
  const path = "/solutions/" + s.slug;
  return <>
    <PageStructuredData path={path} name={s.title} description={s.description}
      breadcrumbs={[{name:"Home",path:"/"},{name:"Services",path:"/services"},{name:s.title,path}]} />
    <PageIntro eyebrow="Industry software" title={[s.title]} intro={s.description}>
      <div className="mt-10 flex flex-wrap items-center gap-6">
        <Btn href={"/contact?suite=" + s.id}>Request a demo</Btn>
        {crm && <ULink href="/services/crm-systems">Compare CRM packages</ULink>}
      </div>
    </PageIntro>
    <Section label="What to test in a demo">
      <div className="grid gap-12 md:grid-cols-2">
        <div className="relative aspect-[4/3]">
          <Image fill sizes="(min-width: 768px) 45vw, 92vw" src={s.image} alt={s.imageAlt} className="object-contain" />
        </div>
        <div>
          <h2 className="n-h3">{s.metrics}</h2>
          <p className="n-body my-6">{s.workflow}</p>
          <ul>{s.capabilities.map(c => <li className="border-t border-[var(--line)] py-3" key={c}>{c}</li>)}</ul>
          <h2 className="n-h4 mt-10">What affects the quote?</h2>
          <p className="n-body mt-4">{s.brief} Integration and migration costs depend on these details.</p>
          {crm && <p className="mt-4">General CRM pricing · {startingPrice(crm)} Confirm the scope for this system separately.</p>}
        </div>
      </div>
    </Section>
  </>;
}
