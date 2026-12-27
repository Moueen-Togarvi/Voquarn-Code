import { notFound } from "next/navigation";
import { getJobOpenings, localPreview, staticParamsOrNone } from "@/lib/data";
import { buildMetadata } from "@/lib/metadata";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { PageIntro, Section } from "@/components/studio/page-intro";
import { Btn, ULink } from "@/components/studio/buttons";

type Props = { params: Promise<{id:string}> };
export const revalidate = 3600;
export async function generateStaticParams() {
  return (await staticParamsOrNone(getJobOpenings)).map(job => ({id:String(job.id)}));
}
async function opening({params}:Props) {
  const {id} = await params;
  return (await getJobOpenings()).find(j => String(j.id) === id) ?? notFound();
}
export async function generateMetadata(props:Props) {
  const j = await opening(props);
  return buildMetadata(j.title + " · " + j.location + " | Voquarn Code", j.description.slice(0,160), "/careers/" + j.id);
}
export default async function Job(props:Props) {
  const j = await opening(props);
  const path = "/careers/" + j.id;
  return <>
    <PageStructuredData name={j.title} path={path} description={j.description}
      breadcrumbs={[{name:"Home",path:"/"},{name:"Careers",path:"/careers"},{name:j.title,path}]} />
    <PageIntro eyebrow={j.department} title={[j.title]} intro={[j.location, j.type, j.salary].filter(Boolean).join(" · ")} />
    <Section label="About the role">
      <p className="n-body max-w-3xl whitespace-pre-line">{j.description}</p>
      <p className="my-8">{j.tags.join(" · ")}</p>
      {localPreview ? (
        <p className="text-sm text-[var(--ink-2)]">Sample role for local preview. Applications are disabled. <ULink href="/careers">All sample roles</ULink></p>
      ) : (
        <div className="flex flex-wrap items-center gap-6"><Btn href={"/careers#job-" + j.id}>View application form</Btn><ULink href="/careers">All openings</ULink></div>
      )}
    </Section>
  </>;
}
