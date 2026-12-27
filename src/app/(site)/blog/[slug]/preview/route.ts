import { ImageResponse } from "next/og";
import { createElement as el } from "react";
import { getBlogPosts } from "@/lib/data";
import { shortBlogTitle } from "@/components/studio/blog-cover";

export const revalidate = 86400;

export async function GET(_: Request, { params }: { params: Promise<{slug:string}> }) {
  const { slug } = await params;
  const post = (await getBlogPosts()).find(p => p.slug === slug);
  if (!post) return new Response(null, {status:404});
  return new ImageResponse(
    el("div", { style: { display: "flex", flexDirection: "column", justifyContent: "space-between", position: "relative", overflow: "hidden", width: "100%", height: "100%", background: "#444444", color: "#f5f5f5", padding: "56px 70px" } },
      el("div", { style: { display: "flex", fontSize: 22, fontFamily: "monospace", letterSpacing: 4 } }, "VOQUARN / JOURNAL"),
      el("div", { style: { display: "flex", position: "absolute", left: 510, top: 205, width: 430, height: 430, borderRadius: 215, background: "radial-gradient(circle at 30% 25%, #dadada, #888888 42%, #282828 85%)", border: "18px solid #666666" } }),
      el("div", { style: { display: "flex", position: "absolute", left: 0, right: 0, bottom: 0, height: 115, background: "#e5e5e5" } }),
      el("div", { style: { display: "flex", zIndex: 2, maxWidth: 1060, fontSize: 102, lineHeight: 0.95, fontWeight: 900, textTransform: "uppercase", letterSpacing: -7, fontFamily: "monospace" } }, shortBlogTitle(post.title)),
      el("div", { style: { display: "flex", zIndex: 2, justifyContent: "space-between", width: "100%", color: "#333333", fontSize: 22, fontFamily: "monospace", fontWeight: 800 } }, el("span", {}, post.category.toUpperCase()), el("span", {}, "VOQUARN.COM")),
    ), { width: 1200, height: 675 },
  );
}
