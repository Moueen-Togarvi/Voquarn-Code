import { CoverFallback } from "@/components/studio/cover-fallback";
import Image from "next/image";
import Link from "next/link";
import type React from "react";
import { notFound } from "next/navigation";
import { ArticleShare } from "@/components/ui/article-share";
import { Btn } from "@/components/studio/buttons";
import { JsonLd } from "@/components/seo/json-ld";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { extractTableOfContents, RichContent } from "@/components/ui/rich-content";
import { TableOfContents } from "@/components/ui/table-of-contents";
import { getBlogPost, getBlogPosts } from "@/lib/data";
import { buildMetadata } from "@/lib/metadata";
import { articleKeywordCluster } from "@/lib/seo-keywords";
import { blogPostJsonLd } from "@/lib/schema";
import { serviceForTopic } from "@/lib/discovery";
import { getSiteUrl } from "@/lib/site-url";
import { AdsterraNative } from "@/components/ui/adsterra-native";

function byline(post: { studioByline?: boolean }) {
  return post.studioByline ? { name: "Voquarn Code", url: "/about" } : { name: "Moueen Togarvi", url: "/ceo" };
}

type BlogPostPageProps = { params: Promise<{ slug: string }> };

// Prebuild the curated publication set so readers and crawlers get cached HTML
// on their first visit. New published URLs share the same hourly ISR cache.
export const dynamicParams = true;
export const revalidate = 3600;

function seoKeywords(post: { title: string; category: string; seoKeywords?: string[] }) {
  return Array.from(
    new Set([...articleKeywordCluster(post.title, post.category), ...(post.seoKeywords ?? [])]),
  );
}

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  return buildMetadata(post.title, post.excerpt, `/blog/${post.slug}`, {
    type: "article",
    publishedTime: post.publishedAt,
    modifiedTime: post.modifiedAt,
    keywords: seoKeywords(post),
    author: byline(post),
    section: post.category,
    tags: post.seoKeywords?.slice(1),
    image: post.coverImage || `/blog/${post.slug}/preview`,
  });
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params;
  const [post, posts] = await Promise.all([getBlogPost(slug), getBlogPosts()]);
  if (!post) notFound();

  const author = byline(post);
  const relatedService = post.category === "Game Development" ? "game-dev" : serviceForTopic(post.title);
  const otherPosts = posts.filter((candidate) => candidate.slug !== post.slug);
  const categoryPosts = otherPosts.filter((candidate) => candidate.category === post.category);
  const relatedPosts = [...categoryPosts, ...otherPosts.filter((candidate) => candidate.category !== post.category)].slice(0, 3);
  const hasRichContent = Boolean(post.content?.length);
  const tableOfContents = hasRichContent ? extractTableOfContents(post.content!) : [];
  const pageKeywords = seoKeywords(post);
  const articleUrl = new URL(`/blog/${post.slug}`, getSiteUrl()).toString();
  const formattedDate = new Date(post.publishedAt).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  return (
    <>
      <PageStructuredData
        path={`/blog/${post.slug}`}
        name={post.title}
        description={post.excerpt}
        type="WebPage"
        keywords={pageKeywords}
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: post.title, path: `/blog/${post.slug}` },
        ]}
      />
      <JsonLd data={blogPostJsonLd({ ...post, coverImage: post.coverImage || `/blog/${post.slug}/preview` })} />

      <div className="pb-10 md:pb-12">
        <header className="n-wrap pt-[88px] md:pt-[104px]">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-[13px] text-[var(--ink-2)]">
              <li>
                <Link href="/" className="transition-colors hover:text-[var(--ink)]">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/blog" className="transition-colors hover:text-[var(--ink)]">
                  Blog
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="max-w-[18rem] truncate text-[var(--ink)]" aria-current="page">
                {post.category}
              </li>
            </ol>
          </nav>
          <div className="mt-4 grid items-center gap-4 border-y border-black/20 py-5 md:grid-cols-[1fr_36%] md:gap-8">
            <div className="min-w-0">
              <h1 className="max-w-[32ch] text-[clamp(1.85rem,3.25vw,3rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
                {post.title}
              </h1>
              <div className="mt-4 flex flex-wrap items-center gap-y-2 divide-x divide-black/25 text-[13px] text-[var(--ink-2)]">
                <Link href={author.url} className="pr-3 text-[var(--ink)] hover:underline">{author.name}</Link>
                <time className="px-3" dateTime={post.publishedAt}>{formattedDate}</time>
                <span className="pl-3">{post.readTime}</span>
              </div>
              <ul aria-label="Article tags" className="mt-4 flex flex-wrap gap-1.5">
                {[...new Set([post.category, ...(post.seoKeywords?.slice(1, 4) ?? [])])].map(tag => (
                  <li key={tag} className="journal-pill">{tag}</li>
                ))}
              </ul>
            </div>
            <div className="relative aspect-[2/1] max-h-[245px] overflow-hidden rounded-xl bg-[var(--night)]">
              {post.coverImage ? (
                <Image src={post.coverImage} alt="" fill priority sizes="(min-width: 768px) 36vw, 100vw" className="object-cover" />
              ) : (
                <CoverFallback title={post.title} category={post.category} readTime={post.readTime} />
              )}
            </div>
          </div>
        </header>

        <div className="n-wrap mt-6 grid gap-5 lg:grid-cols-12 lg:gap-8">
          <aside className="order-last space-y-5 lg:order-first lg:sticky lg:top-28 lg:col-span-3 lg:self-start">
            <TableOfContents items={tableOfContents} />
            <div>
              <p className="n-label mb-3">Share this guide</p>
              <ArticleShare title={post.title} url={articleUrl} />
            </div>
          </aside>

          <article className="min-w-0 lg:col-span-8 lg:col-start-5">
            <AdsterraNative
              key={post.slug + "-start"}
              placement={"blog-" + post.slug + "-start"}
            />
            <div className="border-l-2 border-[var(--accent-from)] pl-5">
              <p className="n-label">Quick overview</p>
              {post.modifiedAt ? (
                <p className="mt-1 text-[13px] text-[var(--ink-2)]">
                  Updated{" "}
                  <time dateTime={post.modifiedAt}>
                    {new Date(post.modifiedAt).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                  </time>
                </p>
              ) : null}
              <p data-speakable className="n-lead mt-3">
                {post.excerpt}
              </p>
            </div>
            <div className="mt-5">
              {hasRichContent ? (
                <RichContent
                  content={post.content!}
                  middleSlot={
                    <AdsterraNative
                      key={post.slug + "-middle"}
                      placement={"blog-" + post.slug + "-middle"}
                    />
                  }
                />
              ) : post.sections?.length ? (
                <div className="n-prose">{post.sections.map((section, index) => <p key={index}>{section}</p>)}</div>
              ) : (
                <p className="n-prose">{post.excerpt}</p>
              )}
            </div>

            <div className="mt-8 grid gap-4 border-t border-[var(--line)] pt-6 sm:grid-cols-[1fr_auto] sm:items-end">
              <div>
                <p className="n-label">Written by</p>
                <h2 className="mt-1 text-[1.3rem] font-medium tracking-[-0.02em]">{author.name}</h2>
                {!post.studioByline && <p className="n-body mt-1 max-w-lg text-[var(--ink-2)]">
                  Founder &amp; CEO at Voquarn Code, focused on product engineering, search growth, and practical AI systems.
                </p>}
              </div>
              <Link href={author.url} className="n-link text-[14px]">
                About the author <span aria-hidden="true" className="n-arrow">→</span>
              </Link>
            </div>
          </article>
        </div>

        {post.category !== "Sport" && <section className="n-wrap mt-10" aria-labelledby="article-cta-heading">
          <div className="grid gap-8 border-t border-[var(--line)] pt-6 md:grid-cols-12 md:items-end">
            <div className="md:col-span-8">
              <p className="n-label">Turn the insight into action</p>
              <h2 id="article-cta-heading" className="n-h3 mt-3 max-w-[22ch]">
                Need a practical plan for your next digital project?
              </h2>
              <p className="n-body mt-4 max-w-xl text-[var(--ink-2)]">
                Tell us what you are building. We will help you clarify the scope, technical approach, and highest-value first step.
              </p>
            </div>
            <div className="md:col-span-4 md:text-right">
              <div className="flex flex-wrap items-center gap-6">
                <Link className="n-link" href={relatedService ? "/services/" + relatedService : "/services"}>Explore services and pricing</Link>
                <Btn href="/contact">Discuss your project</Btn>
              </div>
            </div>
          </div>
        </section>}

        {relatedPosts.length > 0 ? (
          <aside className="n-wrap mt-10" aria-labelledby="related-articles-heading">
            <div className="mb-6 flex items-baseline justify-between gap-5">
              <h2 id="related-articles-heading" className="n-label">
                Related articles
              </h2>
              <Link href="/blog" className="n-link text-[13px]">
                View all
              </Link>
            </div>
            <div className="grid gap-x-6 gap-y-6 border-t border-[var(--line)] pt-5 md:grid-cols-3">
              {relatedPosts.map((relatedPost) => (
                <article key={relatedPost.slug}>
                  <Link href={`/blog/${relatedPost.slug}`} className="group block">
                    <div className="relative aspect-[2/1] overflow-hidden rounded-[4px] bg-[var(--night)]">
                      {relatedPost.coverImage ? (
                        <Image
                          src={relatedPost.coverImage}
                          alt=""
                          fill
                          sizes="(min-width: 768px) 30vw, 100vw"
                          className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                        />
                      ) : (
                        <CoverFallback title={relatedPost.title} category={relatedPost.category} readTime={relatedPost.readTime} />
                      )}
                    </div>
                    <p className="n-label mt-3">
                      <span className="journal-pill">{relatedPost.category}</span> · {relatedPost.readTime}
                    </p>
                    <h3 className="mt-2 text-[1.2rem] font-medium leading-snug tracking-[-0.02em] transition-colors group-hover:text-[var(--accent-from)]">
                      {relatedPost.title}
                    </h3>
                  </Link>
                </article>
              ))}
            </div>
          </aside>
        ) : null}
      </div>
      <AdsterraNative key={post.slug + "-end"} placement={"blog-" + post.slug + "-end"} />
    </>
  );
}
