"use client";
import { useEffect } from "react";
import dynamic from "next/dynamic";
import type { Tool } from "@/lib/tools-catalog";
import { readList, writeList } from "./directory";
const engines = {
  seo: dynamic(() => import("./seo")),
  business: dynamic(() => import("./business")),
  developer: dynamic(() => import("./developer")),
  design: dynamic(() => import("./design")),
  image: dynamic(() => import("./images")),
  marketing: dynamic(() => import("./marketing")),
};
export default function Workspace({ tool }: { tool: Tool }) {
  useEffect(() => {
    writeList(
      "recent",
      [tool.id, ...readList("recent").filter((n) => n !== tool.id)].slice(0, 4),
    );
  }, [tool.id]);
  const Engine = engines[tool.category];
  return (
    <section className="vt-work" aria-label={tool.name}>
      <Engine tool={tool} />
    </section>
  );
}
