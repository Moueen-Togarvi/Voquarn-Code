import { PortfolioGrid } from "@/components/ui/portfolio-grid";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { JsonLd } from "@/components/seo/json-ld";
import { PageHead } from "@/components/studio/page-head";
import { buildMetadata } from "@/lib/metadata";
import { itemListJsonLd } from "@/lib/schema";
import { getPortfolioItems } from "@/lib/data";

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
    <div className="n-wrap">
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
      <PageHead title="Work" intro="Sites, apps and games we have shipped, and what changed for the client." />
      <PortfolioGrid items={portfolioItems} />
    </div>
  );
}
