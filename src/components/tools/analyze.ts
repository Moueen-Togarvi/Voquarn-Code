import { parseDocument, DomUtils as dom } from "htmlparser2";
export function words(s: string) {
  return s.toLowerCase().match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’_-]*/gu) || [];
}
export function density(s: string, term = "") {
  const list = words(s);
  if (!list.length) throw Error("Enter text with at least one word.");
  const counts = new Map<string, number>();
  for (const w of list) counts.set(w, 1 + (counts.get(w) || 0));
  const rows = term.trim()
    ? [term.trim().toLowerCase()]
    : [...counts.keys()]
        .sort((a, b) => counts.get(b)! - counts.get(a)!)
        .slice(0, 20);
  return (
    list.length +
    " words\n" +
    rows
      .map(
        (k) =>
          k +
          " · " +
          (counts.get(k) || 0) +
          " · " +
          (((counts.get(k) || 0) * 100) / list.length).toFixed(2) +
          "%",
      )
      .join("\n")
  );
}
export function analyze(id: number, source: string) {
  if (!source.trim() || source.length > 1000000)
    throw Error("Provide page HTML up to 1 MB.");
  const doc = parseDocument(source);
  const els = dom.findAll(() => true, doc.children);
  if (!els.length) throw Error("Could not find HTML elements.");
  const tags = (s: string) => els.filter((e) => e.name === s);
  const meta = (s: string) =>
    tags("meta")
      .filter(
        (e) => (e.attribs.name || e.attribs.property || "").toLowerCase() === s,
      )
      .map((e) => e.attribs.content || "")
      .filter(Boolean);
  const title = tags("title")
    .map((e) => dom.textContent(e).trim())
    .filter(Boolean);
  const describe = (key: string, vals: string[]) =>
    key +
    ": " +
    (vals.length
      ? vals.join(" | ") + (vals.length > 1 ? " (duplicate)" : "")
      : "missing — add " + key.toLowerCase());
  const tagsReport = [
    describe("Title", title),
    describe("Description", meta("description")),
    "Robots: " + (meta("robots").join(", ") || "no explicit meta directive"),
    describe(
      "Canonical",
      tags("link")
        .filter((e) => e.attribs.rel === "canonical")
        .map((e) => e.attribs.href)
        .filter(Boolean),
    ),
  ];
  if (id === 2) return tagsReport.join("\n");
  if (id === 7)
    return JSON.stringify({
      title: meta("og:title")[0] || title[0] || "Missing title",
      description:
        meta("og:description")[0] ||
        meta("description")[0] ||
        "Missing description",
      image: meta("og:image")[0] || "",
      url: meta("og:url")[0] || "",
    });
  const heads = els.filter((e) => /^h[1-6]$/.test(e.name));
  const outline = heads.map(
    (e, i) =>
      e.name.toUpperCase() +
      " · " +
      (dom.textContent(e).trim() || "Empty heading") +
      (Number(e.name[1]) > Number(heads[i - 1]?.name[1] || 0) + 1
        ? " — skipped level"
        : ""),
  );
  const images = tags("img"),
    missing = images.filter((e) => !("alt" in e.attribs)),
    empty = images.filter((e) => "alt" in e.attribs && !e.attribs.alt.trim());
  const imgReport = [
    images.length +
      " images · " +
      missing.length +
      " missing alt · " +
      empty.length +
      " empty alt",
    ...missing.map((e) => "Add alt: " + (e.attribs.src || "unnamed image")),
  ];
  if (id === 18) return imgReport.join("\n");
  if (id === 17) return outline.join("\n") || "No headings found. Add an H1.";
  if (id === 13) {
    const ids = new Set(
      tags("label")
        .map((e) => e.attribs.for)
        .filter(Boolean),
    );
    const unnamed = els.filter(
      (e) =>
        ["input", "select", "textarea", "button", "a"].includes(e.name) &&
        e.attribs.type !== "hidden" &&
        !e.attribs["aria-label"] &&
        !e.attribs["aria-labelledby"] &&
        !dom.textContent(e).trim() &&
        !ids.has(e.attribs.id) &&
        !dom.hasAttrib(e, "aria-labelledby") &&
        !(
          "name" in (e.parent || {}) &&
          (e.parent as { name: string }).name === "label"
        ),
    );
    return [
      ...imgReport,
      tags("html")[0]?.attribs.lang ? "Language set" : "Add a lang attribute",
      ...unnamed.map(
        (e) =>
          "Review accessible name for " +
          e.name +
          " " +
          (e.attribs.id || e.attribs.href || ""),
      ),
      "Manual keyboard and screen reader checks still required.",
    ].join("\n");
  }
  if (id === 20) {
    const blocks = tags("script").filter(
      (e) => e.attribs.type === "application/ld+json",
    );
    return (
      blocks
        .map((e, i) => {
          try {
            const obj = JSON.parse(dom.textContent(e)),
              list = [obj].flatMap((x) =>
                Array.isArray(x) ? x : x?.["@graph"] || [x],
              );
            return (
              "Block " +
              (i + 1) +
              ": " +
              (list.length
                ? list
                    .map((x) =>
                      [
                        obj?.["@context"] || x?.["@context"]
                          ? "Context present"
                          : "Missing @context",
                        x?.["@type"] || "Missing @type",
                      ].join(" · "),
                    )
                    .join("\n")
                : "Empty graph")
            );
          } catch {
            return "Block " + (i + 1) + ": invalid JSON";
          }
        })
        .join("\n") || "No JSON-LD blocks found."
    );
  }
  if (id === 19) {
    for (const e of els)
      if (["style", "script", "noscript", "template", "head"].includes(e.name))
        dom.removeElement(e);
    return (
      outline.join("\n") +
      "\n" +
      density(dom.innerText(tags("body")[0] || doc).replace(/\s+/g, " "))
    );
  }
  return [
    ...tagsReport,
    "H1 count: " + tags("h1").length + " · aim for one main heading",
    ...outline,
    ...imgReport,
    tags("a").filter((e) => e.attribs.href).length + " links with href",
  ].join("\n");
}
