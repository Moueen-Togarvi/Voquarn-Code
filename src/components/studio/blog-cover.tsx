import Image from "next/image";

/** Two editorial words on the image; the full title remains in the article and list. */
export function shortBlogTitle(title: string) {
  const words = title.replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/).filter(Boolean);
  const useful = words.filter((word) => !/^(a|an|the|to|for|of|in|on|and|or|how|what|why|with|your|is|are)$/i.test(word));
  return (useful.length >= 2 ? useful : words).slice(0, 2).join(" ");
}

export function BlogCover({ title, category, className = "" }: {
  title: string;
  category: string;
  slug: string;
  className?: string;
}) {
  return (
    <span className={`blog-cover ${className}`} aria-hidden="true">
      <Image src="/blog-cover-grey.png" alt="" fill sizes="(min-width: 720px) 688px, 114px" className="blog-cover__image" />
      <span className="blog-cover__title">{shortBlogTitle(title)}</span>
      <Image src="/blog-cover-grey.png" alt="" fill sizes="(min-width: 720px) 688px, 114px" className="blog-cover__orb" />
      <span className="blog-cover__tag">{category}</span>
    </span>
  );
}
