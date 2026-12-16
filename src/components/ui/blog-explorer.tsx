import { CoverFallback } from "@/components/studio/cover-fallback";
import Image from "next/image";
import Link from "next/link";
import type React from "react";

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

function BlogRow({ post, index }: { post: BlogExplorerPost; index: number }) {
  return (
    <li data-reveal="" style={{ "--reveal-delay": `${Math.min(index, 6) * 0.04}s` } as React.CSSProperties}>
      <Link
        href={`/blog/${post.slug}`}
        prefetch={false}
        className="group relative grid grid-cols-[minmax(0,1fr)_clamp(7rem,26vw,13rem)] items-center gap-3 border-t border-black/20 py-4 md:gap-7"
      >
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-[-1px] h-px origin-left scale-x-0 bg-[image:var(--accent-gradient)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100"
        />
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--ink-2)]">
            <span className="journal-pill">{post.category}</span>
            <span>{post.readTime}</span>
          </div>
          <h3 className="mt-2 text-[clamp(1rem,1.5vw,1.375rem)] font-bold leading-tight tracking-[-0.025em] group-hover:underline">
            {post.title}
          </h3>
          <p className="n-body mt-1 hidden max-w-[84ch] text-[var(--ink-2)] sm:line-clamp-2">{post.excerpt}</p>
        </div>
        <div className="relative aspect-[4/3] overflow-hidden rounded-lg bg-[var(--night)] sm:aspect-[16/9]">
          {post.coverImage ? (
            <Image src={post.coverImage} alt={`${post.title} cover`} fill sizes="(min-width: 800px) 208px, 28vw" className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]" />
          ) : (
            <CoverFallback title={post.title} serial={String(index + 1).padStart(2, "0")} category={post.category} readTime={post.readTime} />
          )}
        </div>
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
  const featured = !isFiltering && currentPage === 1 ? posts[0] : undefined;
  const listPosts = featured ? posts.slice(1) : posts;

  return (
    <div>
      <section className="n-wrap pt-[88px] md:pt-[104px]">
        <div className="grid gap-4 md:grid-cols-[1fr_minmax(18rem,32%)] md:items-end">
          <div>
            <p className="n-label mb-2">Blog</p>
            <h1 className="text-[clamp(2rem,4vw,3.75rem)] font-semibold leading-[1.04] tracking-[-0.045em]">
              Ideas you can put to work.
            </h1>
          </div>
          <form action="/blog" method="get">
            <label htmlFor="blog-search" className="sr-only">
              Search blog articles
            </label>
            <div className="flex items-center gap-2 rounded-full border border-black/25 bg-white/60 px-4 focus-within:border-black">
              <input
                id="blog-search"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="Search articles"
                className="h-11 min-w-0 flex-1 bg-transparent text-[1.05rem] outline-none placeholder:text-[var(--ink-3)]"
              />
              {activeTopic ? <input type="hidden" name="topic" value={activeTopic} /> : null}
              <button type="submit" className="n-link shrink-0 text-[14px]">
                Search <span aria-hidden="true" className="n-arrow">→</span>
              </button>
            </div>
          </form>
        </div>

        <div className="my-5 flex flex-wrap items-center gap-2 border-y border-black/20 py-3 text-[13px]" aria-label="Popular blog topics">
          {blogTopics.map((topic) => {
            const isActive = activeTopic === topic.value;
            return (
              <Link
                key={topic.value}
                prefetch={false}
                href={blogHref(1, query, isActive ? null : topic.value)}
                aria-current={isActive ? "true" : undefined}
                className={`rounded-full border px-3 py-2 transition-colors ${isActive ? "border-[var(--ink)] bg-[var(--ink)] text-white" : "border-black/20 bg-white/50 hover:border-black"}`}
              >
                {topic.label}
              </Link>
            );
          })}
          {isFiltering ? (
            <Link href="/blog" className="n-link n-link--accent">
              Clear filters
            </Link>
          ) : null}
          <span className="ml-auto text-[13px] text-[var(--ink-2)]" aria-live="polite">
            {isFiltering ? `${totalPosts} matching article${totalPosts === 1 ? "" : "s"}` : `${totalPosts} articles`}
          </span>
        </div>
      </section>

      {featured ? (
        <section className="n-wrap pb-6">
          <article data-reveal="">
            <Link prefetch={false} href={`/blog/${featured.slug}`} className="group grid items-center gap-4 md:grid-cols-[minmax(0,38%)_1fr] md:gap-7">
              <div className="relative aspect-[2/1] max-h-[245px] overflow-hidden rounded-xl bg-[var(--night)]">
                {featured.coverImage ? (
                  <Image
                    src={featured.coverImage}
                    alt=""
                    fill
                    priority
                    sizes="(min-width: 768px) 38vw, 100vw"
                    className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
                  />
                ) : (
                  <CoverFallback title={featured.title} serial="Featured" category={featured.category} readTime={featured.readTime} />
                )}
              </div>
              <div>
                <p className="flex items-center gap-3 text-xs font-semibold">Featured <span className="journal-pill">{featured.category}</span></p>
                <h2 className="mt-2 max-w-[36ch] text-[clamp(1.45rem,2.25vw,2.1rem)] font-semibold tracking-[-0.035em] leading-[1.12]">{featured.title}</h2>
                <p className="n-body mt-2 max-w-[74ch] line-clamp-2 text-[var(--ink-2)]">{featured.excerpt}</p>
                <p className="mt-3 text-[14px]">
                  <span className="n-link">
                    Read article <span aria-hidden="true" className="n-arrow">→</span>
                  </span>
                  <span className="ml-4 text-[13px] text-[var(--ink-2)]">{featured.readTime}</span>
                </p>
              </div>
            </Link>
          </article>
        </section>
      ) : null}

      <section className="n-wrap pb-10">
        {posts.length > 0 ? (
          <>
            <div className="flex items-baseline justify-between gap-4 border-t-2 border-[var(--ink)] py-3">
              <h2 className="text-base font-bold">{isFiltering ? "Search results" : currentPage === 1 ? "Latest articles" : "Article archive"}</h2>
              <span className="text-[13px] text-[var(--ink-2)]">
                Page {currentPage} of {totalPages}
              </span>
            </div>
            <ul className="border-b border-[var(--line)]">
              {listPosts.map((post, index) => (
                <BlogRow key={post.slug} post={post} index={index} />
              ))}
            </ul>
            <BlogPagination currentPage={currentPage} totalPages={totalPages} query={query} topic={activeTopic} />
          </>
        ) : (
          <div className="border-t border-[var(--line)] py-16">
            <h2 className="n-h3">No matching articles</h2>
            <p className="n-body mt-3 max-w-md text-[var(--ink-2)]">Try a broader phrase or clear the topic filter to explore the full library.</p>
            <div className="mt-8">
              <Link href="/blog" className="n-link n-link--accent">
                Show all articles
              </Link>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
