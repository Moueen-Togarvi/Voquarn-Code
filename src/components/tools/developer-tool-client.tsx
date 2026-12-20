"use client";

import { useState } from "react";
import { Copy } from "lucide-react";

const titles: Record<string,string> = { "base64-encoder": "Base64 Encoder / Decoder", "jwt-decoder": "JWT Decoder", "uuid-generator": "UUID Generator", "url-encoder-decoder": "URL Encoder / Decoder" };
export function DeveloperToolClient({ slug }: { slug: string }) {
  const [input, setInput] = useState(""); const [output, setOutput] = useState("");
  const title = titles[slug] ?? "Developer Tool";
  function run() { try { if (slug === "base64-encoder") setOutput(btoa(unescape(encodeURIComponent(input)))); else if (slug === "url-encoder-decoder") setOutput(decodeURIComponent(input)); else if (slug === "jwt-decoder") { const part=input.split(".")[1]; setOutput(part ? JSON.stringify(JSON.parse(atob(part.replace(/-/g,"+").replace(/_/g,"/"))), null, 2) : "Invalid JWT"); } else setOutput(input); } catch { setOutput("Unable to process this input"); } }
  function generate() { setOutput(crypto.randomUUID()); }
  return <main className="min-h-screen bg-[var(--ground)] px-5 pb-20 pt-28 text-[var(--ink)]"><div className="n-wrap max-w-4xl"><p className="mb-4 text-xs text-[var(--ink-2)]"><a href="/tools">← Back to Tools</a> / {title}</p><h1 className="n-page-title text-4xl">{title}</h1><p className="mt-4 text-[var(--ink-2)]">Fast browser-based processing. Your data stays on this device.</p><div className="mt-8 rounded-xl border border-[var(--line)] bg-[var(--panel)] p-4 md:p-6">{slug !== "uuid-generator"&&<textarea value={input} onChange={e=>setInput(e.target.value)} placeholder="Paste your input here" className="h-52 w-full resize-none rounded-lg border border-[var(--line)] bg-[var(--ground)] p-4 font-mono text-sm outline-none focus:border-[var(--accent-from)]"/>}<div className="mt-4 flex gap-3"><button onClick={slug === "uuid-generator" ? generate : run} className="h-11 flex-1 rounded-lg bg-[var(--accent-from)] text-sm font-medium text-white">{slug === "uuid-generator" ? "Generate UUID" : "Process"}</button>{output&&<button onClick={()=>navigator.clipboard.writeText(output)} className="flex h-11 items-center gap-2 rounded-lg border border-[var(--line)] px-4 text-sm"><Copy size={15}/>Copy</button>}</div><pre className="mt-4 min-h-32 whitespace-pre-wrap rounded-lg bg-[var(--ink)] p-4 font-mono text-sm leading-6 text-[var(--on-night)]">{output||"Result will appear here"}</pre></div></div></main>;
}
