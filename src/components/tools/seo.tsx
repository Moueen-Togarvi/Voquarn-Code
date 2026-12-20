import { useState, useRef, useEffect } from "react";
import {
  type Data,
  type Props,
  Result,
  useFields,
  escapeHTML as esc,
  Field,
} from "./core";
import { analyze, density } from "./analyze";
const sample =
  '<html lang="en"><head><title>Voquarn</title><meta name="description" content="Tools for builders"></head><body><h1>Free tools</h1><img src="logo.png"><script type="application/ld+json">{"@context":"https://schema.org","@type":"Organization"}</script></body></html>';
const example = "https://example.com/";
const initial: Data = {
  Title: "Tools for builders",
  Description: "Find the right tool for your next project.",
  URL: example,
  Image: example + "cover.png",
  Agent: "*",
  Disallow: "/drafts/",
  Sitemap: example + "sitemap.xml",
  URLs: example + "\n" + example + "about",
  Type: "Organization",
  Name: "Example",
  Languages: "en " + example + "\nfr " + example + "fr",
  Text: "Build better tools. Share your tools.",
  Keyword: "tools",
  Source: "newsletter",
  Medium: "email",
  Campaign: "launch",
  From: "/old",
  Status: "301",
  Server: "Apache",
};
const fields: Record<number, string[]> = {
  1: ["Title", "Description"],
  3: ["Agent", "Disallow", "Sitemap"],
  4: ["URLs"],
  5: ["Type", "Name", "URL"],
  6: ["Title", "Description", "URL", "Image"],
  8: ["Title", "Description", "URL"],
  9: ["Text", "Keyword"],
  10: ["URL"],
  11: ["Languages"],
  14: ["Text"],
  15: ["URL", "Source", "Medium", "Campaign"],
  16: ["From", "URL", "Status", "Server"],
};
function address(s: string) {
  const url = new URL(s);
  if (!/^https?:$/.test(url.protocol) || url.username || url.password)
    throw Error("Enter a full http or https address.");
  return url;
}
export function generate(id: number, v: Data) {
  const lines = (s: string) =>
    s
      .trim()
      .split(/\r?\n/)
      .map((x) => x.trim())
      .filter(Boolean);
  const url = () => esc(address(v.URL).href);
  if (fields[id].some((k) => k !== "Keyword" && !v[k].trim()))
    throw Error("Fill in the required fields.");
  switch (id) {
    case 1:
      return (
        "<title>" +
        esc(v.Title) +
        '</title>\n<meta name="description" content="' +
        esc(v.Description) +
        '">'
      );
    case 3:
      return [
        "User-agent: " + v.Agent,
        ...lines(v.Disallow).map((x) => "Disallow: " + x),
        "Sitemap: " + address(v.Sitemap).href,
      ].join("\n");
    case 4:
      return (
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
        lines(v.URLs)
          .map((x) => "  <url><loc>" + esc(address(x).href) + "</loc></url>")
          .join("\n") +
        "\n</urlset>"
      );
    case 5:
      return JSON.stringify(
        {
          "@context": "https://schema.org",
          "@type": v.Type,
          [v.Type === "Article" ? "headline" : "name"]: v.Name,
          url: address(v.URL).href,
        },
        null,
        2,
      ).replaceAll("<", "\\u003c");
    case 6:
      return Object.entries({
        title: v.Title,
        description: v.Description,
        image: address(v.Image).href,
        url: address(v.URL).href,
        type: "website",
      })
        .map(
          ([k, val]) =>
            '<meta property="og:' + k + '" content="' + esc(val) + '">',
        )
        .join("\n");
    case 8:
      return address(v.URL).href + "\n" + v.Title + "\n" + v.Description;
    case 9:
      return density(v.Text, v.Keyword);
    case 10:
      return '<link rel="canonical" href="' + url() + '">';
    case 11:
      return lines(v.Languages)
        .map((row) => {
          const [lang, link] = row.split(/\s+/);
          if (!/^[a-zA-Z-]+$/.test(lang))
            throw Error("Use a language code followed by a URL per line.");
          return (
            '<link rel="alternate" hreflang="' +
            lang +
            '" href="' +
            esc(address(link).href) +
            '">'
          );
        })
        .join("\n");
    case 14:
      return v.Text.normalize("NFKD")
        .replace(/\p{M}/gu, "")
        .toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, "-")
        .replace(/^-|-$/g, "");
    case 15: {
      const u = address(v.URL);
      for (const k of ["Source", "Medium", "Campaign"])
        u.searchParams.set("utm_" + k.toLowerCase(), v[k]);
      return u.href;
    }
    case 16: {
      const u = address(v.URL).href;
      if (!/^\/[\w/.-]*$/.test(v.From) || /[;{}$#'"]/.test(u))
        throw Error("Use simple paths and a URL without rule syntax.");
      return v.Server === "Apache"
        ? "Redirect " + v.Status + " " + v.From + " " + u
        : "location = " + v.From + " { return " + v.Status + " " + u + "; }";
    }
    default:
      throw Error("Unsupported operation");
  }
}
export default function SEO({ tool: { id, slug, mode } }: Props) {
  const { v, field } = useFields(initial);
  const [src, set] = useState(""),
    [method, choose] = useState("URL"),
    [output, save] = useState(""),
    [error, fail] = useState(""),
    [status, note] = useState(""),
    [busy, wait] = useState(false);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  function reset() {
    save("");
    fail("");
    note("");
  }
  async function run() {
    reset();
    wait(true);
    const a = new AbortController();
    controller.current = a;
    try {
      if (mode !== "page") {
        save(generate(id, v));
        return;
      }
      let html = src;
      if (method === "URL") {
        address(src);
        const r = await fetch("/api/tools/page", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: src }),
          signal: a.signal,
        });
        const data = await r.json();
        if (!r.ok) throw Error(data.message);
        html = data.html;
        note("HTTP " + data.status + " · " + data.redirects + " redirects");
      }
      save(analyze(id, html));
    } catch (e) {
      if (!a.signal.aborted)
        fail(e instanceof Error ? e.message : "Unable to analyse this page.");
    } finally {
      if (controller.current === a) wait(false);
    }
  }
  const og = id === 7 && output ? JSON.parse(output) : null;
  return (
    <div className="vt-half">
      <fieldset disabled={busy} className="vt-stack" onChange={reset}>
        {mode === "page" ? (
          <>
            <div className="vt-row">
              {["URL", "Paste HTML", "HTML file"].map((m) => (
                <button
                  key={m}
                  aria-pressed={m === method}
                  onClick={() => {
                    choose(m);
                    set("");
                    reset();
                  }}
                >
                  {m}
                </button>
              ))}
            </div>
            {method === "HTML file" ? (
              <label>
                Choose HTML
                <input
                  type="file"
                  accept=".html,.htm"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    set("");
                    if (f && f.size <= 1000000) set(await f.text());
                    else fail("Use HTML up to 1 MB.");
                  }}
                />
              </label>
            ) : (
              <Field
                label={method === "URL" ? "Public page URL" : "Page source"}
                type={method === "URL" ? "url" : "area"}
                value={src}
                change={set}
              />
            )}
            <small>
              {method === "URL"
                ? "Only this address goes to Voquarn. Checks the returned HTML without running scripts."
                : "Analyzed locally, without running page scripts."}
            </small>
            <button
              onClick={() => {
                reset();
                choose("Paste HTML");
                set(sample);
              }}
            >
              Load example
            </button>
          </>
        ) : (
          fields[id].map((k) =>
            field(
              k,
              k === "Type"
                ? ["Organization", "WebSite", "Article"]
                : k === "Status"
                  ? ["301", "302"]
                  : k === "Server"
                    ? ["Apache", "Nginx"]
                    : [
                          "Disallow",
                          "Languages",
                          "URLs",
                          "Text",
                          "Description",
                        ].includes(k)
                      ? "area"
                      : "text",
            ),
          )
        )}
        <button className="primary" onClick={run}>
          {mode === "page"
            ? "Analyze page"
            : id === 9
              ? "Count keywords"
              : id === 8
                ? "Preview"
                : "Generate"}
        </button>
      </fieldset>
      <div className="vt-stack">
        <strong aria-live="polite">
          {busy ? "Checking page…" : status || "Result"}
        </strong>
        {busy && (
          <button onClick={() => controller.current?.abort()}>Cancel</button>
        )}
        {error && <p role="alert">{error}</p>}
        {(og || id === 8) && (
          <div className="vt-box">
            {og && (
              <div className="vt-preview p-4 !min-h-28">
                {og.image || "Missing image URL"}
              </div>
            )}
            <small>{og ? og.url : v.URL}</small>
            <div className="text-xl text-blue-800">
              {og ? og.title : v.Title}
            </div>
            <p>{og ? og.description : v.Description}</p>
          </div>
        )}
        {output ? (
          <Result
            text={output}
            name={
              slug +
              ({
                3: ".txt",
                4: ".xml",
                5: ".json",
                1: ".html",
                6: ".html",
                10: ".html",
                11: ".html",
              }[id] || ".txt")
            }
          />
        ) : (
          <p>Results will appear here.</p>
        )}
      </div>
    </div>
  );
}
