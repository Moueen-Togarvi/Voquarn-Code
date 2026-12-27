import Link from "next/link";
import { ChevronDown } from "lucide-react";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { buildMetadata } from "@/lib/metadata";
import { itemListJsonLd, serviceJsonLd } from "@/lib/schema";
import { getServices } from "@/lib/data";
import { PageHead } from "@/components/studio/page-head";
import { ServiceIcon } from "@/components/studio/service-icon";
import { gamesFirst } from "@/lib/service-priority";
import type { Service } from "@/lib/site-data";

/** Extras that are not stored with the packages. `unit` marks a subscription. */
const extras: Record<string, { unit?: string; note: string }> = {
  "web-dev": { note: "Free domain and hosting for the first year." },
  "crm-systems": {
    unit: "/month",
    note: "Or PKR 20,000 a year, or PKR 30,000 one-time. See a working demo within 4 hours.",
  },
};

function fromPrice(service: Service) {
  const prices = (service.subServices ?? []).map((sub) => sub.pricePkr).filter((price) => price > 0);
  if (!prices.length) return "On request";
  return `from PKR ${Math.min(...prices).toLocaleString("en-US")}${extras[service.id]?.unit ?? ""}`;
}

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
  const services = gamesFirst(await getServices());

  return (
    <div className="n-wrap">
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
      <PageHead title="Services" intro="What we build and what it costs. Open a row for packages and prices." />

      <section id="pricing" className="ed-groups !mt-9 scroll-mt-24">
        {services.map((service) => {
          const extra = extras[service.id];
          return (
            <details key={service.id} id={service.id} className="ed-fold scroll-mt-24">
              <summary>
                <span className="ed-svc-icon"><ServiceIcon id={service.id} /></span>
                <h2 className="font-medium">{service.title}</h2>
                <span className="ml-auto whitespace-nowrap text-sm text-[var(--ink-2)]">{fromPrice(service)}</span>
                <ChevronDown size={16} className="flex-none text-[var(--ink-2)]" aria-hidden="true" />
              </summary>
              <div className="ed-fold-body">
                <p className="max-w-xl text-[15px] text-[var(--ink-2)]">{service.description}</p>
                {service.subServices?.length ? (
                  <ul className="mt-4 text-[15px]">
                    {service.subServices.map((sub) => (
                      <li key={sub.id} className="flex justify-between gap-6 border-t border-[var(--line)] py-2">
                        {sub.name}
                        <span className="flex-none tabular-nums text-[var(--ink-2)]">
                          {sub.pricePkr > 0
                            ? `PKR ${sub.pricePkr.toLocaleString("en-US")}${sub.priceUsd > 0 ? ` / $${sub.priceUsd.toLocaleString("en-US")}` : ""}`
                            : "On request"}
                        </span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="ed-chips mt-4">
                    {service.deliverables.map((item) => (
                      <span key={item} className="ed-chip !text-xs">{item}</span>
                    ))}
                  </div>
                )}
                {extra ? <p className="mt-2 text-sm">{extra.note}</p> : null}
                <p className="mt-4 flex flex-wrap gap-6 text-sm">
                  <Link href={`/services/${service.id}`} className="n-link">Full details →</Link>
                  <Link href="/contact" className="n-link">Ask about this →</Link>
                </p>
              </div>
            </details>
          );
        })}
      </section>
      <p className="mt-4 text-sm text-[var(--ink-2)]">Prices are starting points. You get a written scope and a clear price before any work begins.</p>
    </div>
  );
}
