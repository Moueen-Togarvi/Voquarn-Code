import { JsonLd } from "@/components/seo/json-ld";
import { absoluteUrl } from "@/lib/schema";
import { notFound } from "next/navigation";
import Image from "next/image";
import { PageIntro, Section } from "@/components/studio/page-intro";
import { Btn, ULink } from "@/components/studio/buttons";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { buildMetadata } from "@/lib/metadata";
import { getPortfolioItems } from "@/lib/data";
import { serviceForTopic } from "@/lib/discovery";

type Props = { params: Promise<{slug: string}> };
export async function generateStaticParams() {
  return (await getPortfolioItems()).map(({slug}) => ({slug}));
}
async function project({params}: Props) {
  const {slug} = await params;
  return (await getPortfolioItems()).find(p => p.slug === slug) ?? notFound();
}
export async function generateMetadata(props: Props) {
  const p = await project(props);
  return buildMetadata(p.title + " | " + p.category + " | Voquarn Code", p.summary || p.outcome, "/portfolio/" + p.slug, {image:p.imageUrl || undefined});
}
export default async function CaseStudy(props: Props) {
  const p = await project(props);
  const path = "/portfolio/" + p.slug;
  const service = serviceForTopic(p.category);
  return <>
    {p.videoUrl && p.uploadDate && <JsonLd data={{
      "@context": "https://schema.org", "@type": "VideoObject", name: p.title,
      description: p.summary, thumbnailUrl: absoluteUrl(p.imageUrl), uploadDate: p.uploadDate,
      duration: p.duration, contentUrl: absoluteUrl(p.videoUrl), mainEntityOfPage: absoluteUrl(path),
    }} />}
    <PageStructuredData path={path} name={p.title} description={p.summary}
      breadcrumbs={[{name:"Home",path:"/"},{name:"Portfolio",path:"/portfolio"},{name:p.title,path}]} />
    <PageIntro eyebrow={p.category} title={[p.title]} intro={p.summary}>
      <div className="mt-10 flex flex-wrap gap-8">
        <ULink href="/portfolio">All projects</ULink>
        {p.liveUrl && <ULink external href={p.liveUrl} accent>Visit project</ULink>}
      </div>
    </PageIntro>
    <Section label="Project details">
      <div className="grid gap-10 md:grid-cols-2">
        {p.videoUrl ? (
          <video className="aspect-video w-full rounded-lg bg-[#111]" poster={p.imageUrl} controls playsInline preload="metadata" aria-label={p.title}>
            <source src={p.videoUrl} type="video/mp4" />
            Your browser does not support video playback.
          </video>
        ) : p.imageUrl ? (
          <div className="relative aspect-[16/10]"><Image src={p.imageUrl} alt={p.title + " preview"} fill sizes="(min-width:768px) 45vw, 92vw" className="object-contain object-top" /></div>
        ) : null}
        <div className="space-y-6">
          {p.outcome && <><h2 className="n-h3">Outcome</h2><p className="n-lead">{p.outcome}</p></>}
          {p.stack.length > 0 && <><h2 className="n-h4">Technology</h2><p>{p.stack.join(" · ")}</p></>}
          <div className="flex flex-wrap items-center gap-6">
            <Btn href="/contact">Plan a similar project</Btn>
            <ULink href={service ? "/services/" + service : "/services"}>Explore services</ULink>
          </div>
        </div>
      </div>
    </Section>
  </>;
}
