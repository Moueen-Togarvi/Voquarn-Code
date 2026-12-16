import { PortfolioGrid } from "@/components/ui/portfolio-grid";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { PageIntro } from "@/components/studio/page-intro";
import { Reveal, RevealLines } from "@/components/studio/reveal";
import { ULink } from "@/components/studio/buttons";
import { buildMetadata } from "@/lib/metadata";
import { itemListJsonLd } from "@/lib/schema";
import { getPortfolioItems } from "@/lib/data";
import Image from "next/image";

const pageTitle = "Portfolio & Case Studies | Voquarn Code";
const pageDescription =
  "Explore Voquarn Code projects, including ecommerce stores and games. See project outcomes, technologies and live examples.";
const pageKeywords = [
  "web development portfolio Pakistan",
  "website design case studies",
  "Next.js projects portfolio",
  "mobile app development portfolio",
  "SaaS development case studies",
  "AI automation projects",
  "ecommerce website portfolio",
  "UI UX design portfolio Pakistan",
  "software agency case studies",
];

export const metadata = buildMetadata(
  pageTitle,
  pageDescription,
  "/portfolio",
  {
    keywords: pageKeywords,
  },
);

// Regenerated hourly so admin edits reach the live site without a redeploy.
export const revalidate = 3600;

export default async function PortfolioPage() {
  const portfolioItems = await getPortfolioItems();

  return (
    <>
      <PageStructuredData
        path="/portfolio"
        name={pageTitle}
        description={pageDescription}
        type="CollectionPage"
        keywords={pageKeywords}
      />
      <JsonLd
        data={itemListJsonLd(
          portfolioItems.map((item) => ({
            name: item.title,
            path: `/portfolio/${item.slug}`,
            description: item.summary,
          })),
          "Voquarn Code case studies",
        )}
      />
      <PageIntro
        eyebrow="Work"
        title={["Selected work,", "by service."]}
        intro="Explore our published projects, from online stores to games. Filter by service, then open the live project."
      />

      <section className="n-wrap pb-10 md:pb-14">
        <PortfolioGrid items={portfolioItems} />
      </section>

      <section className="border-t border-[var(--line)] py-10 md:py-14">
        <div className="n-wrap">
          <Reveal as="p" className="n-label mb-8" variant="fade">
            Case studies
          </Reveal>
          <RevealLines as="h2" className="n-h2 mb-14 max-w-[16ch] md:mb-20" lines={["Snapshots from", "recent projects."]} />
          <div className="border-b border-[var(--line)]">
            {portfolioItems.map((item) => (
              <article key={item.slug} id={item.slug} data-reveal="" className="grid scroll-mt-28 gap-8 border-t border-[var(--line)] py-10 md:grid-cols-12 md:gap-8 md:py-14">
                <div className="relative aspect-[16/10] overflow-hidden rounded-[4px] bg-[var(--night)] md:col-span-5">
                  {item.imageUrl ? (
                    <Image
                      src={item.imageUrl}
                      alt={`${item.title} preview`}
                      fill
                      sizes="(min-width: 768px) 40vw, 92vw"
                      className="object-cover object-top"
                    />
                  ) : null}
                </div>
                <div className="flex flex-col md:col-span-6 md:col-start-7">
                  <p className="n-label">{item.category}</p>
                  <h3 className="n-h3 mt-3"><ULink href={`/portfolio/${item.slug}`}>{item.title}</ULink></h3>
                  {item.summary ? <p className="n-body mt-5 text-[var(--ink-2)]">{item.summary}</p> : null}
                  {item.outcome ? (
                    <div className="mt-6 border-l-2 border-[var(--accent-from)] pl-4">
                      <p className="n-label">Outcome</p>
                      <p className="mt-1 text-[1.05rem] leading-snug">{item.outcome}</p>
                    </div>
                  ) : null}
                  {item.stack.length ? (
                    <p className="mt-6 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-[var(--ink-2)]">
                      {item.stack.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </p>
                  ) : null}
                  {item.liveUrl ? (
                    <div className="mt-auto pt-8 text-[15px]">
                      <ULink href={item.liveUrl} arrow="up-right" accent external>
                        Open live project
                      </ULink>
                    </div>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
