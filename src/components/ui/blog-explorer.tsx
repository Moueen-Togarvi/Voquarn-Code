import { ArrowRight, Search } from "lucide-react";
import { PageHead } from "@/components/studio/page-head";
import { BlogCover } from "@/components/studio/blog-cover";
import Link from "next/link";

export type BlogExplorerPost = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTime: string;
  coverImage?: string | null;
};

export type BlogTopic = { label: string; value: string; terms: string[] };

export const blogTopics: BlogTopic[] = [
  { label: "Game Development", value: "game-dev", terms: ["game development"] },
  { label: "Sport", value: "sport", terms: ["sport"] },
  { label: "Software Agency", value: "software-agency", terms: ["software agency", "software company"] },
  { label: "Web Development", value: "web-development", terms: ["web development", "website agency", "web agency"] },
  { label: "Digital marketing", value: "digital-marketing", terms: ["digital agency", "marketing", "seo", "aeo", "geo"] },
  { label: "Ecommerce", value: "ecommerce", terms: ["shopify", "ecommerce", "e-commerce"] },
  { label: "AI & Automation", value: "ai-automation", terms: ["artificial intelligence", "ai ", "automation", "agent"] },
];

export function blogSearchText(post: BlogExplorerPost) {
  return `${post.title} ${post.excerpt} ${post.category}`.toLocaleLowerCase();
}

function blogHref(page: number, query: string, topic: string | null) {
  const params = new URLSearchParams();
  if (query) params.set("q", query);
  if (topic) params.set("topic", topic);
  if (page > 1) params.set("page", String(page));
  const suffix = params.toString();
  return suffix ? `/blog?${suffix}` : "/blog";
}

function BlogRow({ post }: { post: BlogExplorerPost }) {
  return (
    <li>
      <Link href={`/blog/${post.slug}`} prefetch={false} className="ed-post" aria-label={post.title}>
        <BlogCover title={post.title} category={post.category} slug={post.slug} className="blog-cover--thumb" />
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{post.title}</span>
          <span className="mt-0.5 line-clamp-1 text-[13px] text-[var(--ink-2)]">{post.excerpt}</span>
          <span className="mt-1 block text-xs text-[var(--ink-2)]">{post.category} · {post.readTime}</span>
        </span>
        <ArrowRight size={16} className="ed-go" aria-hidden="true" />
      </Link>
    </li>
  );
}

function paginationItems(currentPage: number, totalPages: number) {
  const pages = new Set([1, totalPages, currentPage - 1, currentPage, currentPage + 1]);
  const visiblePages = [...pages].filter((page) => page > 0 && page <= totalPages).sort((a, b) => a - b);
  const items: Array<number | "ellipsis"> = [];
  visiblePages.forEach((page, index) => {
    if (index > 0 && page - visiblePages[index - 1] > 1) items.push("ellipsis");
    items.push(page);
  });
  return items;
}

function BlogPagination({ currentPage, totalPages, query, topic }: { currentPage: number; totalPages: number; query: string; topic: string | null }) {
  if (totalPages <= 1) return null;
  return (
    <nav className="mt-6 flex flex-wrap items-center justify-between gap-3 text-[14px]" aria-label="Blog pagination">
      <div className="min-w-24">
        {currentPage > 1 ? (
          <Link prefetch={false} href={blogHref(currentPage - 1, query, topic)} rel="prev" className="n-link">
            <span aria-hidden="true">←</span> Previous
          </Link>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-1">
        {paginationItems(currentPage, totalPages).map((item, index) =>
          item === "ellipsis" ? (
            <span key={`ellipsis-${index}`} className="px-2 text-[var(--ink-2)]" aria-hidden="true">
              …
            </span>
          ) : (
            <Link
              key={item}
              prefetch={false}
              href={blogHref(item, query, topic)}
              aria-current={item === currentPage ? "page" : undefined}
              aria-label={`Page ${item}`}
              className={`flex h-9 min-w-9 items-center justify-center rounded-[3px] px-2 tabular-nums transition-colors ${item === currentPage ? "bg-[var(--ink)] text-[var(--ground)]" : "text-[var(--ink-2)] hover:text-[var(--ink)]"}`}
            >
              {item}
            </Link>
          ),
        )}
      </div>
      <div className="min-w-24 text-right">
        {currentPage < totalPages ? (
          <Link prefetch={false} href={blogHref(currentPage + 1, query, topic)} rel="next" className="n-link">
            Next <span aria-hidden="true" className="n-arrow">→</span>
          </Link>
        ) : null}
      </div>
    </nav>
  );
}

type BlogExplorerProps = { posts: BlogExplorerPost[]; totalPosts: number; currentPage: number; totalPages: number; query: string; activeTopic: string | null };

export function BlogExplorer({ posts, totalPosts, currentPage, totalPages, query, activeTopic }: BlogExplorerProps) {
  const isFiltering = Boolean(query || activeTopic);

  return (
    <div className="n-wrap pb-10">
      <PageHead title="Blog" intro="Short, practical guides on games, AI, web and sport.">
        <form action="/blog" method="get" className="relative mx-auto mt-6 max-w-md">
          <input
            name="q"
            type="search"
            aria-label="Search articles"
            defaultValue={query}
            placeholder={`Search ${isFiltering ? "" : `${totalPosts} `}articles`}
            className="ed-input !pr-11"
          />
          {activeTopic ? <input type="hidden" name="topic" value={activeTopic} /> : null}
          <button type="submit" aria-label="Search" className="absolute inset-y-0 right-0 grid w-11 place-items-center text-[var(--ink-2)] hover:text-[var(--ink)]">
            <Search size={16} />
          </button>
        </form>
      </PageHead>

      <nav className="ed-pills mt-6" aria-label="Blog topics">
        <Link href={blogHref(1, query, null)} prefetch={false} aria-current={activeTopic ? undefined : "true"}>All</Link>
        {blogTopics.map((topic) => (
          <Link
            key={topic.value}
            prefetch={false}
            href={blogHref(1, query, topic.value)}
            aria-current={activeTopic === topic.value ? "true" : undefined}
          >
            {topic.label}
          </Link>
        ))}
      </nav>

      {isFiltering ? (
        <p className="mt-6 text-sm text-[var(--ink-2)]">
          {totalPosts} matching article{totalPosts === 1 ? "" : "s"}. <Link href="/blog" className="n-link text-[var(--ink)]">Clear</Link>
        </p>
      ) : null}

      <ul className="ed-posts !mt-6">
        {posts.map((post) => (
          <BlogRow key={post.slug} post={post} />
        ))}
      </ul>
      <BlogPagination currentPage={currentPage} totalPages={totalPages} query={query} topic={activeTopic} />
    </div>
  );
}
