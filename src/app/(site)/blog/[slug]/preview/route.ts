import { ImageResponse } from "next/og";
import { createElement as el } from "react";
import { getBlogPosts } from "@/lib/data";

export const revalidate = 86400;

export async function GET(_: Request, { params }: { params: Promise<{slug:string}> }) {
  const { slug } = await params;
  const post = (await getBlogPosts()).find(p => p.slug === slug);
  if (!post) return new Response(null, {status:404});
  return new ImageResponse(
    el("div", {style: {
      display:"flex", flexDirection:"column", justifyContent:"space-between",
      width:"100%", height:"100%", background:"#111116", color:"#fff",
      padding:"64px 78px", borderLeft:"20px solid #ff5400",
    }},
      el("div", {style:{fontSize:34, color:"#ff9861"}}, "Voquarn Code   /   " + post.category),
      el("div", {style:{fontSize:post.title.length > 95 ? 58 : 72, lineHeight:1.1, letterSpacing:-2}}, post.title),
      el("div", {style:{fontSize:28, color:"#cbcbd3"}}, "voquarn.com     ·     " + post.readTime),
    ), {width:1200,height:675},
  );
}
