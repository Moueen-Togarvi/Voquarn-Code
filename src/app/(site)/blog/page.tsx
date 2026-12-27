import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import {
  BlogExplorer,
  blogSearchText,
  blogTopics,
} from "@/components/ui/blog-explorer";
import { buildMetadata, parseBlogPage } from "@/lib/metadata";
import { blogJsonLd } from "@/lib/schema";
import { getBlogPosts } from "@/lib/data";
import { AdsterraNative } from "@/components/ui/adsterra-native";

const pageTitle = "Voquarn Code Blog | Game Development, AI, Web & Sport";
const pageDescription =
  "Explore practical game development tutorials, AI workflows and web engineering guides, plus Voquarn Code’s coverage of international sport.";
const pageKeywords = [
  "game development tutorials",
  "international sport",
  "web development tutorials",
  "Next.js performance guides",
  "website conversion optimization",
  "AI automation guides",
  "AI agents for business",
  "SaaS product development articles",
  "digital growth strategy Pakistan",
];

// Regenerated hourly so new/edited posts reach the live site without a redeploy.
export const revalidate = 3600;

const PAGE_SIZE = 12;

type BlogPageProps = {
  searchParams: Promise<{
    q?: string | string[];
    topic?: string | string[];
    page?: string | string[];
  }>;
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

// Metadata and rendered cards must resolve the same filtered page and bounds.
async function getBlogPageData(searchParams: BlogPageProps["searchParams"]) {
  const filters = await searchParams;
  const query = (firstValue(filters.q) ?? "").trim().slice(0, 120);
  const requestedTopic = firstValue(filters.topic) ?? "";
  const activeTopic = blogTopics.find((topic) => topic.value === requestedTopic) ?? null;
  const currentPage = parseBlogPage(firstValue(filters.page));
  const posts = await getBlogPosts();
  const queryTokens = query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  // The unfiltered page can use the already-sorted list directly.
  const isFiltering = Boolean(query || activeTopic);
  const filteredPosts = isFiltering
    ? posts.filter((post) => {
        const text = blogSearchText(post);
        const matchesQuery = queryTokens.every((token) => text.includes(token));
        const matchesTopic = !activeTopic || (post.category === "Sport" || activeTopic.value === "sport"
          ? post.category === activeTopic.label
          : activeTopic.terms.some((term) => text.includes(term)));
        return matchesQuery && matchesTopic;
      })
    : posts;
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  if (currentPage > totalPages) notFound();
  const pagePosts = filteredPosts.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  return { query, requestedTopic, activeTopic, currentPage, totalPages, pagePosts, totalPosts: filteredPosts.length };
}

export async function generateMetadata({ searchParams }: BlogPageProps) {
  const { query, requestedTopic, currentPage } = await getBlogPageData(searchParams);
  const hasFilters = Boolean(query || requestedTopic);
  const title = currentPage > 1 ? `${pageTitle} — Page ${currentPage}` : pageTitle;

  return buildMetadata(
    title,
    pageDescription,
    hasFilters ? "/blog" : currentPage > 1 ? `/blog?page=${currentPage}` : "/blog",
    { keywords: pageKeywords, noIndex: hasFilters },
  );
}

export default async function BlogPage({ searchParams }: BlogPageProps) {
  const { query, requestedTopic, activeTopic, currentPage, totalPages, pagePosts, totalPosts } = await getBlogPageData(searchParams);
  // Only the posts actually on screen are narrowed to the card fields.
  const explorerPosts = pagePosts.map(
    ({ slug, title, excerpt, category, readTime, coverImage }) => ({
      slug,
      title,
      excerpt,
      category,
      readTime,
      coverImage,
    }),
  );

  return (
    <>
      <PageStructuredData
        path={query || requestedTopic || currentPage === 1 ? "/blog" : `/blog?page=${currentPage}`}
        name={pageTitle}
        description={pageDescription}
        type="CollectionPage"
        keywords={pageKeywords}
      />
      <JsonLd data={blogJsonLd(pagePosts)} />
      <BlogExplorer
        posts={explorerPosts}
        totalPosts={totalPosts}
        currentPage={currentPage}
        totalPages={totalPages}
        query={query}
        activeTopic={activeTopic?.value ?? null}
      />
      <AdsterraNative
        key={query + ":" + requestedTopic + ":" + currentPage}
        placement="blog-index"
      />
    </>
  );
}
