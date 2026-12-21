import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { buildMetadata } from "@/lib/metadata";
import {
  bySlug,
  categories,
  groups,
  isCategory,
  related,
  toolsCatalog,
} from "@/lib/tools-catalog";
import { Directory } from "@/components/tools/directory";
import { abs, DirectorySchema, Schema } from "@/components/tools/schema";
import Workspace from "@/components/tools/workspace";
import { AdsterraNative } from "@/components/ui/adsterra-native";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return [...groups, ...toolsCatalog.map((t) => t.slug)].map((slug) => ({
    slug,
  }));
}
export async function generateMetadata({ params }: Props) {
  const { slug } = await params,
    t = bySlug.get(slug);
  if (isCategory(slug))
    return buildMetadata(
      categories[slug] + " Tools | Voquarn Code",
      "Browse free " +
        categories[slug] +
        " tools. " +
        toolsCatalog.find((x) => x.category === slug)?.description,
      "/tools/" + slug,
    );
  if (!t) return { robots: { index: false, follow: false } };
  return buildMetadata(t.title, t.description + " " + t.tip, t.path, {
    keywords: [t.name, categories[t.category]],
  });
}
export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  if (isCategory(slug))
    return (
      <>
        <DirectorySchema category={slug} />
        <Directory category={slug} />
        <AdsterraNative placement={"tools-category-" + slug} />
      </>
    );
  const t = bySlug.get(slug);
  if (!t) notFound();
  const group = categories[t.category],
    path = "/tools/" + t.category;
  const data = [
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        ["Tools", "/tools"],
        [group, path],
        [t.name, t.path],
      ].map(([name, p], i) => ({
        "@type": "ListItem",
        position: i + 1,
        name,
        item: abs(p),
      })),
    },
    {
      "@type": "WebApplication",
      name: t.name,
      url: abs(t.path),
      description: t.description,
      operatingSystem: "Web",
      applicationCategory: "UtilitiesApplication",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    },
    { "@type": "WebPage", name: t.name, url: abs(t.path) },
  ];
  return (
    <div className="vt-page">
      <Schema data={data} />
      <nav className="vt-crumb" aria-label="Breadcrumb">
        <Link href="/tools">
          <ArrowLeft size={15} /> Back to tools
        </Link>{" "}
        / <Link href={path}>{group}</Link> / <span>{t.name}</span>
      </nav>
      <h1>
        {t.name}
        <span>.</span>
      </h1>
      <p>{t.description}</p>
      <Workspace key={slug} tool={t} />
      <AdsterraNative key={"tool-ad-" + slug} placement={"tool-" + slug} />
      <div className="vt-guide">
        <div>
          <h2>Using {t.name}</h2>
          <p>{t.tip}</p>
        </div>
        <div>
          <details>
            <summary>Where is my data processed?</summary>
            <p>
              {t.mode === "page"
                ? "URL mode sends the public address to Voquarn to retrieve one page. Pasted HTML and files stay on this device."
                : t.mode === "model"
                  ? "Your device downloads the required model on demand. Images stay in your browser."
                  : "This tool works in your browser. Only details you choose to submit in an inquiry are sent to Voquarn."}
            </p>
          </details>
          <details>
            <summary>What should I check before sharing?</summary>
            <p>
              {
                {
                  seo: "Validate the final markup on the published page. Search engines decide how to display it.",
                  business:
                    "Review rates, currency and time periods. Estimates are for planning and are not binding quotes.",
                  design:
                    "Test the exported design against your own background, browser and fonts.",
                  developer:
                    "Review the output with your application’s own tests and remove any secrets.",
                  image:
                    "Check the result at full size and keep your original file. Re-encoding can remove metadata.",
                  marketing:
                    "Check links, formatting and audience details on the target device.",
                }[t.category]
              }
            </p>
          </details>
        </div>
      </div>
      <h2>Related tools</h2>
      <div className="vt-tabs">
        {related(t).map((x) => (
          <Link key={x.id} href={x.path}>
            {x.name}
            <ArrowUpRight size={14} />
          </Link>
        ))}
      </div>
      <Link className="vt-cta" href={"/services/" + t.service}>
        Explore{" "}
        {t.service === "web-dev"
          ? "web development"
          : t.service === "app-dev"
            ? "app development"
            : "SaaS development"}{" "}
        services <ArrowUpRight />
      </Link>
    </div>
  );
}
