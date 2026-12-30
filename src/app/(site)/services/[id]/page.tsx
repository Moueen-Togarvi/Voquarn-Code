import { notFound } from "next/navigation";
import Image from "next/image";
import { JsonLd } from "@/components/seo/json-ld";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { Reveal, RevealLines } from "@/components/studio/reveal";
import { Btn, ULink } from "@/components/studio/buttons";
import { FaqRows } from "@/components/studio/faq-rows";
import { FeaturedVideos } from "@/components/studio/featured-videos";
import { buildMetadata } from "@/lib/metadata";
import { faqJsonLd, serviceJsonLd } from "@/lib/schema";
import { buyerQuestions, startingPrice, serviceForTopic } from "@/lib/discovery";
import { SUITES } from "@/lib/suites";
import { getBlogPosts, getServices, getService, getPortfolioItems, getSiteSettings } from "@/lib/data";
import type { PortfolioItem } from "@/lib/site-data";
import { WhatsAppLink } from "@/components/ui/whatsapp-link";
import { serviceKeywordCluster } from "@/lib/seo-keywords";
type ServiceDetailPageProps = {
  params: Promise<{ id: string }>;
};

// Matches the "Best for SaaS" / "Most Popular" badges used in services-toggle.tsx.
const featuredSubServiceIds = new Set(["ecommerce-web", "saas-web", "saas-app", "full-saas", "custom-crm"]);

export async function generateStaticParams() {
  const services = await getServices();
  return services.map((service) => ({ id: service.id }));
}

export async function generateMetadata({ params }: ServiceDetailPageProps) {
  const { id } = await params;
  const service = await getService(id);

  if (!service) {
    notFound();
  }

  return buildMetadata(
    `${service.title} Services in Pakistan | Voquarn Code`,
    service.description,
    `/services/${service.id}`,
    {
      keywords: serviceKeywordCluster(service.title, service.id),
    },
  );
}

const projectSlugs: Record<string, string[]> = {
  "crm-systems": ["cs-department-crm", "dairy-farm-management", "city-care-hms"],
  "saas-apps": ["voquarn-care", "sightline"],
  "web-dev": ["sunrise-path", "barqway", "gpgc-bahawalnagar"],
};

function getRelatedWork(id: string, items: PortfolioItem[]) {
  const selected = projectSlugs[id];
  if (selected) return items.filter(item => selected.includes(item.slug));
  return items.filter(item => serviceForTopic(item.category) === id);
}

export default async function ServiceDetailPage({ params }: ServiceDetailPageProps) {
  const { id } = await params;
  const [service, portfolioItems, site] = await Promise.all([
    getService(id),
    getPortfolioItems(),
    getSiteSettings(),
  ]);

  if (!service) {
    notFound();
  }

  const relatedWork = getRelatedWork(id, portfolioItems);
  const pageKeywords = serviceKeywordCluster(service.title, service.id);
  const guides = (await getBlogPosts()).filter(p => serviceForTopic(p.title) === id).slice(0, 3);
  const buyer = buyerQuestions[id];
  const firstPackage = service.subServices?.[0];
  const serviceFaqs = [
    ...(firstPackage ? [{ question: `What does the ${firstPackage.name} package include?`, answer: firstPackage.features.join("; ") + "." }] : []),
    { question: "When can we expect delivery?", answer: id === "web-dev" ? "Basic sites typically take 2–3 weeks. We confirm the schedule after reviewing your pages and content." : id === "saas-apps" ? "Custom web apps and SaaS products typically take 4–8 weeks depending on scope. We confirm milestones before development." : `Share your scope for ${service.title.toLowerCase()} and your required launch date. We confirm the delivery schedule before work begins.` },

    { question: `Can international clients hire Voquarn Code for ${service.title.toLowerCase()}?`, answer: `Yes. Voquarn Code is based in ${site.location} and works with clients in Pakistan and internationally. Use the contact page to discuss your market, project requirements, and preferred communication schedule.` },
    { question: `How is ${service.title.toLowerCase()} priced?`, answer: startingPrice(service) + " Confirm deliverables, revisions and support before work starts." },
    { question: "What should I include in a project enquiry?", answer: "Share your business goal, current website or system, required deliverables, integrations, target market, budget, and deadline. We can then discuss a suitable scope and next step." },
  ];

  return (
    <div className="relative">
      <PageStructuredData
        path={`/services/${service.id}`}
        name={`${service.title} Services in Pakistan | Voquarn Code`}
        description={service.description}
        type="WebPage"
        keywords={pageKeywords}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Services", path: "/services" },
          { name: service.title, path: `/services/${service.id}` },
        ]}
      />
      <JsonLd data={serviceJsonLd(service)} />
      <JsonLd data={faqJsonLd(serviceFaqs)} />

      <section className="n-wrap pb-8 pt-[88px] md:pb-10 md:pt-[104px]">
        <Reveal className="mb-3 flex gap-2 text-[13px] text-[var(--ink-2)]" variant="fade">
          <ULink href="/services" arrow="none">
            Services
          </ULink>
          <span aria-hidden="true">/</span>
          <span>{service.title}</span>
        </Reveal>
        <RevealLines as="h1" className="n-page-title max-w-[26ch]" lines={[service.title]} />
        <div className="mt-5 grid gap-4 md:mt-6 md:grid-cols-12 md:items-end">
          <Reveal as="p" className="n-lead max-w-xl text-[var(--ink-2)] md:col-span-7" delay={0.2}>
            <span data-speakable>{service.description}</span>
          </Reveal>
          <Reveal className="flex items-center gap-7 md:col-span-5 md:justify-end" delay={0.3}>
            <Btn href="/contact">Start a project</Btn>
            {service.subServices?.length ? <ULink href="#packages" arrow="down">See packages</ULink> : <ULink href="#service-questions">Questions</ULink>}
          </Reveal>
        </div>
      </section>

      <section className="n-wrap grid gap-6 pb-16 md:grid-cols-2">
        <div><h2 className="n-h4">Starting price</h2><p className="n-body mt-3">{startingPrice(service)}</p></div>
        {buyer && <div><h2 className="n-h4">{buyer[0]}</h2><p className="n-body mt-3">{buyer[1]}</p></div>}
      </section>
      {service.deliverables.length ? (
        <section className="border-t border-[var(--line)] py-10 md:py-14">
          <div className="n-wrap grid gap-8 md:grid-cols-12">
            <Reveal as="p" className="n-label md:col-span-3" variant="fade">
              What we deliver
            </Reveal>
            <ul className="border-b border-[var(--line)] md:col-span-9">
              {service.deliverables.map((item, index) => (
                <li key={item} data-reveal="" className="grid grid-cols-[3rem_1fr] border-t border-[var(--line)] py-5 md:py-6">
                  <span className="n-accent-text pt-1 text-[13px] tabular-nums">{String(index + 1).padStart(2, "0")}</span>
                  <span className="n-h4">{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {service.subServices && service.subServices.length > 0 ? (
        <section id="packages" className="scroll-mt-24 border-t border-[var(--line)] py-10 md:py-14">
          <div className="n-wrap">
            <Reveal as="p" className="n-label mb-8" variant="fade">
              Packages
            </Reveal>
            <RevealLines as="h2" className="n-h2 mb-6 max-w-[16ch] md:mb-8" lines={["Pick a starting", "point."]} />
            <div className="grid border-l border-t border-[var(--line)] md:grid-cols-2 lg:grid-cols-3">
              {service.subServices.map((sub) => {
                const featured = featuredSubServiceIds.has(sub.id);
                return (
                  <article
                    key={sub.id}
                    data-reveal=""
                    className="group relative flex flex-col border-b border-r border-[var(--line)] p-6 transition-colors duration-500 hover:bg-[var(--ground-2)] md:p-8"
                  >
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-[2px] origin-left scale-x-0 bg-[image:var(--accent-gradient)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
                    />
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-[1.25rem] font-medium leading-snug tracking-[-0.02em]">{sub.name}</h3>
                      {featured ? <span className="n-accent-text shrink-0 pt-1 text-[11px] font-medium">Best choice</span> : null}
                    </div>
                    {sub.description ? <p className="mt-2 text-[13px] leading-5 text-[var(--ink-2)]">{sub.description}</p> : null}
                    <p className="mt-6 text-[2rem] font-medium leading-none tracking-[-0.04em]">
                      {(sub.priceUsd ?? 0) > 0 && sub.pricePkr === 0 && sub.priceUsdt === 0 ? (
                        <>${sub.priceUsd?.toLocaleString("en-US")}</>
                      ) : (
                        <>
                          <span className="mr-1 align-top text-[12px] font-normal tracking-normal text-[var(--ink-2)]">PKR</span>
                          {sub.pricePkr ? sub.pricePkr.toLocaleString("en-US") : "On request"}
                        </>
                      )}
                    </p>
                    {sub.priceUsdt ? <p className="mt-1 text-[12px] text-[var(--ink-2)]">Starting from · USDT {sub.priceUsdt.toLocaleString()}</p> : null}
                    <ul className="mt-6 border-b border-[var(--line)]">
                      {sub.features.slice(0, 5).map((feature) => (
                        <li key={feature} className="border-t border-[var(--line)] py-2.5 text-[13px] leading-5 text-[var(--ink-2)]">
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <div className="mt-auto pt-6 text-[14px]">
                      <WhatsAppLink
                        href={`https://wa.me/${site.whatsapp}?text=Hi%20Voquarn%20Code,%20I%20want%20to%20discuss%20the%20${encodeURIComponent(service.title + " - " + sub.name)}%20package.`}
                        className="n-link"
                      >
                        Discuss on WhatsApp <span aria-hidden="true" className="n-arrow n-arrow--up">↗</span>
                      </WhatsAppLink>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {relatedWork.length > 0 ? (
        <section className="n-night py-10 md:py-14" data-nav-theme="dark">
          <div className="n-wrap">
            <div className="mb-10 flex items-baseline justify-between gap-6">
              <h2 className="text-[13px]">Recent Work</h2>
              <ULink href="/portfolio" accent className="text-[13px]">
                All work
              </ULink>
            </div>
            {id === "motion-graphics" ? (
              <>
                <FeaturedVideos items={relatedWork} />
                <ul className="mt-6 flex flex-wrap gap-5">{relatedWork.map(item => <li key={item.slug}><ULink href={`/portfolio/${item.slug}`}>{item.title}</ULink></li>)}</ul>
              </>
            ) : (
              <div className="grid gap-x-8 gap-y-14 md:grid-cols-2">
                {relatedWork.slice(0, 4).map((item) => (
                  <Reveal key={item.slug} as="article">
                    <a href={`/portfolio/${item.slug}`} className="group block">
                      <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] bg-[#111]">
                        {item.imageUrl ? (
                          <Image
                            src={item.imageUrl}
                            alt={`${item.title} preview`}
                            fill
                            sizes="(min-width: 768px) 45vw, 92vw"
                            className="object-cover object-top transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                          />
                        ) : null}
                      </div>
                      <p className="mt-4 text-[13px]">
                        {item.title}
                        <span className="text-[var(--on-night-2)]"> / {item.category}</span>
                      </p>
                      {item.outcome ? <p className="mt-1 text-[13px] text-[var(--on-night-2)]">{item.outcome}</p> : null}
                    </a>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </section>
      ) : null}

      {id === "crm-systems" || guides.length ? (
        <section className="n-wrap py-14">
          <h2 className="n-h3 mb-8">Further reading</h2>
          {id === "crm-systems" && SUITES.map(s => <div key={s.id} className="py-3"><ULink href={"/solutions/" + s.slug}>{s.title}</ULink></div>)}
          {guides.map(p => <div key={p.slug} className="py-3"><ULink href={"/blog/" + p.slug}>{p.title}</ULink></div>)}
        </section>
      ) : null}
      <section className="border-t border-[var(--line)] py-10 md:py-14" aria-labelledby="service-questions">
        <div className="n-wrap grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-4">
            <RevealLines as="h2" id="service-questions" className="n-h3" lines={["Before", "you start"]} />
            <Reveal className="mt-8" delay={0.1}>
              <ULink href="/contact" accent>
                Discuss the scope of your project
              </ULink>
            </Reveal>
          </div>
          <div className="md:col-span-8">
            <FaqRows items={serviceFaqs} />
          </div>
        </div>
      </section>
    </div>
  );
}
