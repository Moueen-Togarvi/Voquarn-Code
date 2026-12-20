import { getSiteUrl } from "@/lib/site-url";
import { categories, toolsCatalog, type Category } from "@/lib/tools-catalog";
export const abs = (path: string) => new URL(path, getSiteUrl()).href;
export function Schema({ data }: { data: unknown }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@graph": data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}
export function DirectorySchema({ category }: { category?: Category }) {
  const tools = toolsCatalog.filter(
    (t) => !category || category === t.category,
  );
  return (
    <Schema
      data={[
        {
          "@type": "ItemList",
          name: category ? categories[category] : "Voquarn Tools",
          itemListElement: tools.map((t, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: t.name,
            url: abs(t.path),
          })),
        },
      ]}
    />
  );
}
