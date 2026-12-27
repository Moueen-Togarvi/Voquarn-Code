import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronDown } from "lucide-react";
import { BlogCover } from "@/components/studio/blog-cover";
import { ArticleShare } from "@/components/ui/article-share";
import { JsonLd } from "@/components/seo/json-ld";
import { PageStructuredData } from "@/components/seo/page-structured-data";
import { extractTableOfContents, RichContent } from "@/components/ui/rich-content";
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
  const formatDate = (value: string) =>
    new Date(value).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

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

      <div className="n-wrap !max-w-[720px] pb-6">
        <header className="pt-8 md:pt-10">
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2 text-[13px] text-[var(--ink-2)]">
              <li><Link href="/" className="hover:text-[var(--ink)]">Home</Link></li>
              <li aria-hidden="true">/</li>
              <li><Link href="/blog" className="hover:text-[var(--ink)]">Blog</Link></li>
              <li aria-hidden="true">/</li>
              <li className="text-[var(--ink)]" aria-current="page">{post.category}</li>
            </ol>
          </nav>

          <h1 className="mt-4 text-balance text-[1.5rem] font-bold leading-[1.25] tracking-[-0.02em] md:text-[1.75rem]">
            {post.title}
          </h1>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] pb-4">
            <p className="text-[13px] text-[var(--ink-2)]">
              <Link href={author.url} className="text-[var(--ink)] hover:underline">{author.name}</Link>
              {" · "}
              <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
              {" · "}
              {post.readTime}
              {post.modifiedAt && formatDate(post.modifiedAt) !== formatDate(post.publishedAt) ? (
                <>
                  {" · Updated "}
                  <time dateTime={post.modifiedAt}>{formatDate(post.modifiedAt)}</time>
                </>
              ) : null}
            </p>
            <ArticleShare title={post.title} url={articleUrl} />
          </div>
        </header>

        <BlogCover title={post.title} category={post.category} slug={post.slug} className="blog-cover--hero mt-6" />

        <article>
          <p data-speakable className="mt-6 text-[1.0625rem] font-medium leading-[1.7]">
            {post.excerpt}
          </p>

          {tableOfContents.length > 1 ? (
            <details className="ed-toc mt-5">
              <summary>
                In this article
                <ChevronDown size={16} aria-hidden="true" />
              </summary>
              <ol>
                {tableOfContents.map((item) => (
                  <li key={item.id} className={item.level === 3 ? "pl-4" : undefined}>
                    <a href={`#${item.id}`}>{item.label}</a>
                  </li>
                ))}
              </ol>
            </details>
          ) : null}

          <AdsterraNative key={post.slug + "-start"} placement={"blog-" + post.slug + "-start"} />

          {hasRichContent ? (
            <RichContent
              content={post.content!}
              middleSlot={<AdsterraNative key={post.slug + "-middle"} placement={"blog-" + post.slug + "-middle"} />}
            />
          ) : post.sections?.length ? (
            <div className="n-prose">{post.sections.map((section, index) => <p key={index}>{section}</p>)}</div>
          ) : null}
        </article>

        <p className="mt-10 border-t border-[var(--line)] pt-5 text-sm text-[var(--ink-2)]">
          Written by <Link href={author.url} className="n-link text-[var(--ink)]">{author.name}</Link>
          {post.studioByline ? "" : ", Founder & CEO at Voquarn Code."}
        </p>

        {post.category !== "Sport" ? (
          <section className="ed-cta-box mt-8 !p-6" aria-labelledby="article-cta-heading">
            <h2 id="article-cta-heading" className="font-semibold">Need help with your own project?</h2>
            <p className="mx-auto mt-1 max-w-md text-sm text-[var(--ink-2)]">
              Tell us what you are building and we will suggest a clear first step.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              <Link href="/contact" className="ed-btn ed-btn--primary">Discuss your project</Link>
              <Link href={relatedService ? "/services/" + relatedService : "/services"} className="ed-btn">
                Services and pricing
              </Link>
            </div>
          </section>
        ) : null}

        {relatedPosts.length > 0 ? (
          <aside className="mt-12" aria-labelledby="related-articles-heading">
            <div className="flex items-end justify-between gap-4">
              <h2 id="related-articles-heading" className="n-h2">Read next</h2>
              <Link href="/blog" className="n-link text-sm">All posts →</Link>
            </div>
            <div className="ed-posts !mt-4">
              {relatedPosts.map((related) => (
                <Link key={related.slug} href={`/blog/${related.slug}`} className="ed-post" aria-label={related.title}>
                  <BlogCover title={related.title} category={related.category} slug={related.slug} className="blog-cover--thumb" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{related.title}</span>
                    <span className="mt-0.5 block text-xs text-[var(--ink-2)]">{related.category} · {related.readTime}</span>
                  </span>
                  <ArrowRight size={16} className="ed-go" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </aside>
        ) : null}
      </div>
      <AdsterraNative key={post.slug + "-end"} placement={"blog-" + post.slug + "-end"} />
    </>
  );
}
