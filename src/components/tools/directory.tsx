"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowUpRight,
  Search,
  Globe,
  Code2,
  BriefcaseBusiness,
  Palette,
  Image as Picture,
  Megaphone,
  ArrowLeft,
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
import {
  categories,
  groups,
  toolsCatalog,
  type Category,
  type Tool,
} from "@/lib/tools-catalog";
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
  function card(t: Tool) {
    const Icon = specific[t.id] || icons[t.category],
      on = saved.includes(t.id);
    return (
      <article className="vt-card" key={t.id}>
        <Link
          href={t.path}
          prefetch={false}
          onMouseEnter={() => router.prefetch(t.path)}
          onFocus={() => router.prefetch(t.path)}
        >
          <span className="vt-row">
            <Icon size={20} strokeWidth={1.65} />
            <small>{categories[t.category]}</small>
          </span>
          <h3>
            {t.name} <ArrowUpRight size={15} />
          </h3>
          <p>{t.description}</p>
        </Link>
        <button
          aria-label={"Save " + t.name}
          aria-pressed={on}
          onClick={() => {
            const next = on
              ? saved.filter((id) => id !== t.id)
              : [...saved, t.id];
            writeList("saved", next);
            setSaved(next);
          }}
        >
          <Star size={16} fill={on ? "currentColor" : "none"} />
        </button>
      </article>
    );
  }
  return (
    <>
      {category ? (
        <Link href="/tools" className="vt-row">
          <ArrowLeft size={16} />
          Back to tools
        </Link>
      ) : null}
      <div className="vt-hero">
        <div>
          <div className="vt-kicker">
            <i />
            Voquarn Tools
          </div>
          <h1>
            {category ? (
              categories[category] + " tools"
            ) : (
              <>
                Built for the people
                <br />
                who build<span>.</span>
              </>
            )}
          </h1>
        </div>
        <div>
          <p>
            {category
              ? "Explore " +
                all.length +
                " free tools for " +
                categories[category].toLowerCase() +
                " work."
              : "Professional online tools for developers, designers, startups, and modern businesses. Fast, private, and free to use."}
          </p>
          <label className="vt-search">
            <Search size={20} />
            <input
              aria-label="Search tools"
              type="search"
              placeholder={"Search " + all.length + " tools"}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </label>
        </div>
      </div>
      <nav className="vt-tabs" aria-label="Tool categories">
        <Link
          href="/tools"
          aria-current={!category && !favorites ? "page" : undefined}
        >
          All <small>100</small>
        </Link>
        {groups.map((g) => {
          const Icon = icons[g];
          return (
            <Link
              key={g}
              href={"/tools/" + g}
              aria-current={category === g && !favorites ? "page" : undefined}
            >
              <Icon size={15} />
              {g === "seo" ? "SEO" : g[0].toUpperCase() + g.slice(1)}{" "}
              <small>
                {toolsCatalog.filter((t) => t.category === g).length}
              </small>
            </Link>
          );
        })}
        <button
          aria-pressed={favorites}
          onClick={() => setFavorites(!favorites)}
        >
          <Star size={15} /> Saved
        </button>
      </nav>
      {!query && !category && !favorites && (
        <>
          <h2>{recent.length ? "Recently used" : "Popular tools"}</h2>
          <div className="vt-grid">
            {(recent.length ? recent : [81, 41, 21, 93])
              .map((n) => toolsCatalog.find((t) => t.id === n))
              .filter((t): t is Tool => !!t)
              .map(card)}
          </div>
        </>
      )}
      <h2 aria-live="polite">
        {favorites
          ? "Saved"
          : query
            ? "Results"
            : category
              ? categories[category]
              : "All tools"}{" "}
        <small>{shown.length}</small>
      </h2>
      <div className="vt-grid">{shown.map(card)}</div>
      {!shown.length && (
        <p>
          {favorites
            ? "Use the star on a tool to save it on this device."
            : "Try a different keyword or category."}
        </p>
      )}
      <Link className="vt-cta" href="/contact#inquiry">
        Need a custom tool for your team? Talk to us <ArrowUpRight />
      </Link>
    </>
  );
}
