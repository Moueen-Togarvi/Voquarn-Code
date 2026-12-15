import { PageStructuredData } from "@/components/seo/page-structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { ServicesToggle } from "@/components/ui/services-toggle";
import { buildMetadata } from "@/lib/metadata";
import { itemListJsonLd, serviceJsonLd } from "@/lib/schema";
import { getServices, getSiteSettings } from "@/lib/data";
import { PageIntro } from "@/components/studio/page-intro";
import { MediaCard } from "@/components/studio/media-card";
import { ProcessSteps } from "@/components/studio/process-steps";
import { Reveal, RevealLines } from "@/components/studio/reveal";
import { ULink } from "@/components/studio/buttons";
import { gamesFirst } from "@/lib/service-priority";

const process = [
  { title: "Discovery and positioning", body: "Goals, audience and scope agreed in writing before work starts." },
  { title: "Structure and visual direction", body: "UX, page structure and the look, designed with your real content." },
  { title: "Build and content", body: "Implementation, integrations and copy, tested on real devices." },
  { title: "Launch and iteration", body: "Go live, measure, then improve with analytics and regular updates." },
];

const pageTitle = "Web, App, Game & AI Automation Services | Voquarn Code";
const pageDescription =
  "Explore Voquarn Code services for conversion-focused websites, mobile apps, SaaS products, games, and AI workflow automation.";
const pageKeywords = [
  "web development services Pakistan",
  "mobile app development services",
  "SaaS development agency",
  "AI automation services",
  "AI agent development",
  "Next.js website development",
  "ecommerce development Pakistan",
  "custom business software",
  "UI UX design services Pakistan",
  "digital transformation agency Pakistan",
];

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/services",
  {
    keywords: pageKeywords,
  },
);

// Regenerated hourly so admin edits to services/pricing reach the live site
// without a redeploy.
export const revalidate = 3600;

export default async function ServicesPage() {
  const [allServices, settings] = await Promise.all([getServices(), getSiteSettings()]);
  const services = gamesFirst(allServices);

  return (
    <>
      <PageStructuredData
        path="/services"
        name={pageTitle}
        description={pageDescription}
        type="CollectionPage"
        keywords={pageKeywords}
      />
      <JsonLd
        data={[
          itemListJsonLd(
            services.map((service) => ({
              name: service.title,
              path: `/services/${service.id}`,
              description: service.description,
            })),
            "Voquarn Code services",
          ),
          // Each service carries its own price range, so answer engines can
          // quote real numbers straight from this page.
          ...services.map(serviceJsonLd),
        ]}
      />
      <PageIntro
        eyebrow="Services"
        title={["Games, web, apps", "and AI, end to end."]}
        intro="Product thinking, sharp visuals and solid engineering, so the result looks right and performs like it was planned properly."
        chips={services.map((service) => ({ href: `#${service.id}`, label: service.title }))}
      />

      {services.map((service, index) => {
        const included = service.subServices?.length
          ? service.subServices.map((sub) => sub.name)
          : service.deliverables;
        return (
          <section key={service.id} id={service.id} className="scroll-mt-24 border-t border-[var(--line)] py-20 md:py-28">
            <div className="n-wrap grid gap-10 md:grid-cols-12 md:gap-8">
              <Reveal className={`md:col-span-6 ${index % 2 ? "md:order-2 md:col-start-7" : ""}`}>
                <MediaCard index={index + 1} label={service.title} caption={service.subServices?.length ? `${service.subServices.length} packages` : undefined} />
              </Reveal>
              <div className={`md:col-span-5 ${index % 2 ? "md:order-1" : "md:col-start-8"}`}>
                <RevealLines as="h2" className="n-h3" lines={[service.title]} />
                <Reveal as="p" className="n-body mt-5 text-[var(--ink-2)]" delay={0.1}>
                  {service.description}
                </Reveal>
                {included.length ? (
                  <Reveal className="mt-8" delay={0.15}>
                    <p className="n-label mb-2">What&rsquo;s included</p>
                    <ul className="border-b border-[var(--line)]">
                      {included.slice(0, 6).map((item) => (
                        <li key={item} className="border-t border-[var(--line)] py-3 text-[15px]">
                          {item}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                ) : null}
                <Reveal className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-[15px]" delay={0.2}>
                  <ULink href={`/services/${service.id}`} accent>
                    Details and pricing
                  </ULink>
                  <ULink href="/contact">Talk to us about {service.title.toLowerCase()}</ULink>
                </Reveal>
              </div>
            </div>
          </section>
        );
      })}

      <section id="pricing" className="scroll-mt-24 border-t border-[var(--line)] py-20 md:py-32">
        <div className="n-wrap">
          <Reveal as="p" className="n-label mb-8" variant="fade">
            Pricing
          </Reveal>
          <RevealLines as="h2" className="n-h2 mb-12 max-w-[14ch] md:mb-16" lines={["Packages with", "clear prices."]} />
          <Reveal>
            <ServicesToggle services={services.filter(s => s.subServices?.length)} whatsapp={settings.whatsapp} />
          </Reveal>
        </div>
      </section>

      <section className="border-t border-[var(--line)] py-20 md:py-32">
        <div className="n-wrap">
          <RevealLines as="h2" className="n-h2 mb-16 max-w-[14ch] md:mb-24" lines={["A simple", "delivery rhythm."]} />
          <ProcessSteps steps={process} label="How a project runs" />
          <Reveal className="mt-16" delay={0.1}>
            <ULink href="/contact" accent>
              Need help choosing the right mix? Talk it through
            </ULink>
          </Reveal>
        </div>
      </section>
    </>
  );
}
