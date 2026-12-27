"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Search,
  Globe,
  Code2,
  BriefcaseBusiness,
  Palette,
  Image as Picture,
  Megaphone,
  Star,
  Braces,
  FileText,
  ChartNoAxesCombined,
  Crop,
  Clock,
  Scan,
  QrCode,
  Type,
  Layers,
  PaintBucket,
  Link2,
  Mail,
  CodeXml,
  Settings2,
} from "lucide-react";
import { PageHead } from "@/components/studio/page-head";
import {
  categories,
  groups,
  toolsCatalog,
  type Category,
  type Tool,
} from "@/lib/tools-catalog";
/** Tools shown per category before the "All" link. */
const PER_GROUP = 6;

const icons = {
  seo: Globe,
  business: BriefcaseBusiness,
  developer: Code2,
  design: Palette,
  image: Picture,
  marketing: Megaphone,
};
const specific: Record<number, typeof Globe> = {
  1: CodeXml,
  2: Scan,
  4: FileText,
  5: Braces,
  7: Picture,
  8: Search,
  9: Type,
  10: Link2,
  12: Scan,
  14: Link2,
  15: Link2,
  16: Settings2,
  21: ChartNoAxesCombined,
  26: Clock,
  38: FileText,
  39: FileText,
  41: Braces,
  42: Braces,
  61: Clock,
  67: PaintBucket,
  73: Layers,
  82: Crop,
  83: Crop,
  92: Scan,
  93: QrCode,
  94: Mail,
  95: Mail,
  96: Mail,
  97: Type,
  98: Clock,
};
export function readList(key: string): number[] {
  try {
    const ids = JSON.parse(localStorage.getItem("vt-" + key) || "[]");
    return Array.isArray(ids) ? ids.filter(Number.isInteger) : [];
  } catch {
    return [];
  }
}
export function writeList(key: string, ids: number[]) {
  try {
    localStorage.setItem("vt-" + key, JSON.stringify(ids));
  } catch {}
}
export function Directory({ category }: { category?: Category }) {
  const router = useRouter();
  const [query, setQuery] = useState(""),
    [saved, setSaved] = useState<number[]>([]),
    [recent, setRecent] = useState<number[]>([]),
    [favorites, setFavorites] = useState(false);
  useEffect(() => {
    const sync = () => {
      setSaved(readList("saved"));
      setRecent(readList("recent"));
    };
    sync();
    window.addEventListener("pageshow", sync);
    return () => window.removeEventListener("pageshow", sync);
  }, []);
  const all = toolsCatalog.filter((t) => !category || t.category === category);
  const shown = all.filter(
    (t) =>
      (!favorites || saved.includes(t.id)) &&
      query
        .toLowerCase()
        .trim()
        .split(/\s+/)
        .every((w) =>
          (
            t.name +
            " " +
            t.description +
            " " +
            categories[t.category] +
            " " +
            t.slug
          )
            .toLowerCase()
            .includes(w),
        ),
  );
  const browsing = !category && !favorites && !query.trim();

  function row(t: Tool) {
    const Icon = specific[t.id] || icons[t.category];
    const on = saved.includes(t.id);
    return (
      <li className="vt-tool" key={t.id}>
        <Link
          href={t.path}
          prefetch={false}
          onMouseEnter={() => router.prefetch(t.path)}
          onFocus={() => router.prefetch(t.path)}
        >
          <span className="ed-svc-icon"><Icon size={16} strokeWidth={1.75} aria-hidden="true" /></span>
          <span className="min-w-0">
            <b>{t.name}</b>
            <small>{t.description}</small>
          </span>
        </Link>
        <button
          type="button"
          aria-label={"Save " + t.name}
          aria-pressed={on}
          onClick={() => {
            const next = on ? saved.filter((id) => id !== t.id) : [...saved, t.id];
            writeList("saved", next);
            setSaved(next);
          }}
        >
          <Star size={15} fill={on ? "currentColor" : "none"} />
        </button>
      </li>
    );
  }

  const sections: { title: string; tools: Tool[]; more?: { href: string; label: string } }[] = [];
  if (browsing) {
    const recentTools = recent
      .map((id) => toolsCatalog.find((t) => t.id === id))
      .filter((t): t is Tool => !!t)
      .slice(0, 4);
    if (recentTools.length) sections.push({ title: "Recently used", tools: recentTools });
    for (const group of groups) {
      const tools = toolsCatalog.filter((t) => t.category === group);
      sections.push({
        title: categories[group],
        tools: tools.slice(0, PER_GROUP),
        more: tools.length > PER_GROUP ? { href: "/tools/" + group, label: `All ${tools.length} →` } : undefined,
      });
    }
  } else {
    sections.push({ title: favorites ? "Saved" : query.trim() ? "Results" : "", tools: shown });
  }

  return (
    <div className="vt-dir">
      <PageHead
        title={category ? categories[category] + " tools" : "Tools"}
        intro={category ? `${all.length} free tools. No sign-up.` : `${all.length} free tools for everyday web work. No sign-up.`}
      >
        <input
          type="search"
          aria-label="Search tools"
          placeholder={`Search ${all.length} tools`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="ed-input mt-6 max-w-sm"
        />
      </PageHead>

      <nav className="ed-seg mt-6 flex flex-wrap gap-1" aria-label="Tool categories">
        <Link href="/tools" aria-current={!category && !favorites ? "page" : undefined}>All</Link>
        {groups.map((g) => (
          <Link key={g} href={"/tools/" + g} aria-current={category === g && !favorites ? "page" : undefined}>
            {g === "seo" ? "SEO" : g[0].toUpperCase() + g.slice(1)}
          </Link>
        ))}
        <button type="button" aria-pressed={favorites} onClick={() => setFavorites(!favorites)}>Saved</button>
      </nav>

      {sections.map((section) => (
        <section key={section.title} className="mt-10">
          {section.title ? (
            <div className="flex items-end justify-between gap-4">
              <h2>{section.title}</h2>
              {section.more ? <Link href={section.more.href} aria-label={`All ${section.title} tools`} className="n-link text-sm">{section.more.label}</Link> : null}
            </div>
          ) : null}
          <ul className="vt-tools">{section.tools.map(row)}</ul>
        </section>
      ))}
      <p role="status" className="mt-4 text-sm">
        {!browsing && !shown.length
          ? favorites
            ? "Use the star on a tool to save it on this device."
            : "Nothing found. Try another word."
          : null}
      </p>
    </div>
  );
}
