// Reads the site's editable content from content/site/**/*.md.
//
// Each file is YAML frontmatter followed by an optional body. The body holds
// the main text of the entry (a service description, a review, an answer).
// Malformed files throw, so a bad edit fails the build instead of publishing
// an empty section.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { parse } from "yaml";

export const SITE_CONTENT_DIRECTORY = path.join(process.cwd(), "content", "site");

export class SiteContentEntry {
  constructor(
    /** Path relative to content/site, used in error messages. */
    readonly file: string,
    readonly data: Record<string, unknown>,
    readonly body: string,
  ) {}

  /** File name without the extension; doubles as the URL slug. */
  get slug() {
    return path.basename(this.file, ".md");
  }

  private fail(field: string, expected: string): never {
    throw new Error(`content/site/${this.file}: "${field}" must be ${expected}`);
  }

  text(field: string): string {
    const value = this.data[field];
    if (typeof value !== "string" || !value.trim()) this.fail(field, "non-empty text");
    return value;
  }

  optionalText(field: string): string {
    const value = this.data[field];
    if (value === undefined || value === null) return "";
    if (typeof value !== "string") this.fail(field, "text (put it in quotes)");
    return value;
  }

  number(field: string, fallback?: number): number {
    const value = this.data[field] ?? fallback;
    if (typeof value !== "number" || !Number.isFinite(value)) this.fail(field, "a number");
    return value;
  }

  textList(field: string): string[] {
    const value = this.data[field] ?? [];
    if (!Array.isArray(value) || !value.every((item) => typeof item === "string")) this.fail(field, "a list of text");
    return value;
  }

  /** A list of nested records, each readable with the same typed accessors. */
  records(field: string): SiteContentEntry[] {
    const value = this.data[field] ?? [];
    if (!Array.isArray(value)) this.fail(field, "a list");
    return value.map((item, index) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) this.fail(`${field}[${index}]`, "a set of fields");
      return new SiteContentEntry(this.file, item as Record<string, unknown>, "");
    });
  }

  requiredBody(): string {
    if (!this.body) throw new Error(`content/site/${this.file}: text is required below the frontmatter`);
    return this.body;
  }
}

export function parseSiteContent(source: string, file: string): SiteContentEntry {
  const match = source.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---(?:\n([\s\S]*))?$/);
  if (!match) throw new Error(`content/site/${file}: missing frontmatter`);
  const data: unknown = parse(match[1]);
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw new Error(`content/site/${file}: frontmatter must be a set of fields`);
  }
  return new SiteContentEntry(file, data as Record<string, unknown>, (match[2] ?? "").trim());
}

export async function readSiteFile(name: string): Promise<SiteContentEntry> {
  const file = `${name}.md`;
  return parseSiteContent(await readFile(path.join(SITE_CONTENT_DIRECTORY, file), "utf8"), file);
}

/** Every entry in a content/site folder, sorted by its `order` field. */
export async function readSiteCollection(folder: string): Promise<SiteContentEntry[]> {
  const files = (await readdir(path.join(SITE_CONTENT_DIRECTORY, folder))).filter((name) => name.endsWith(".md"));
  const entries = await Promise.all(files.map((name) => readSiteFile(`${folder}/${path.basename(name, ".md")}`)));
  return entries.sort((a, b) => a.number("order", 0) - b.number("order", 0) || a.slug.localeCompare(b.slug));
}
