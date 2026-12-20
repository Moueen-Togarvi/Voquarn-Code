export type Task = { id: number; input: string; extra: string; option: string };
function infer(value: unknown): string {
  if (value === null) return "null";
  if (Array.isArray(value))
    return (
      "Array<" + ([...new Set(value.map(infer))].join(" | ") || "unknown") + ">"
    );
  if (typeof value === "object")
    return (
      "{ " +
      Object.entries(value)
        .map(([k, v]) => JSON.stringify(k) + ": " + infer(v))
        .join("; ") +
      " }"
    );
  return typeof value;
}
function decode(s: string) {
  return new TextDecoder("utf-8", { fatal: true }).decode(
    Uint8Array.from(atob(s.replaceAll("-", "+").replaceAll("_", "/")), (c) =>
      c.charCodeAt(0),
    ),
  );
}
export async function processCode({
  id,
  input: s,
  extra,
  option,
}: Task): Promise<string> {
  if (!s.trim() && id !== 58 && id !== 63)
    throw Error("Enter some input first.");
  const pretty = (x: unknown) =>
    JSON.stringify(
      x,
      null,
      option === "4 spaces" ? 4 : option === "Compact" ? 0 : 2,
    );
  switch (id) {
    case 41:
      return pretty(JSON.parse(s));
    case 42:
      JSON.parse(s);
      return "Valid JSON";
    case 43:
    case 44: {
      const csv = (await import("papaparse")).default;
      const delimiter =
        option === "Semicolon" ? ";" : option === "Tab" ? "\t" : ",";
      if (id === 43) {
        const list = JSON.parse(s);
        if (
          !Array.isArray(list) ||
          !list.length ||
          list.some((r) => !r || typeof r !== "object" || Array.isArray(r))
        )
          throw Error("Expected a nonempty JSON array of records.");
        return csv.unparse(
          list.map((row) =>
            Object.fromEntries(
              Object.entries(row).map(([k, v]) => [
                k,
                v && typeof v === "object" ? JSON.stringify(v) : v,
              ]),
            ),
          ),
          {
            delimiter,
            columns: [...new Set(list.flatMap((o) => Object.keys(o)))],
            escapeFormulae: true,
          },
        );
      }
      const result = csv.parse(s, {
        header: true,
        skipEmptyLines: true,
        delimiter,
      });
      if (result.errors.length) throw Error(result.errors[0].message);
      return pretty(result.data);
    }
    case 45:
      return "export type Root = " + infer(JSON.parse(s)) + ";";
    case 46:
      return pretty((await import("yaml")).parse(s, { maxAliasCount: 20 }));
    case 47: {
      const { XMLParser, XMLValidator } = await import("fast-xml-parser");
      if (/<!DOCTYPE|<!ENTITY/i.test(s))
        throw Error("Document types and custom entities are disabled.");
      const valid = XMLValidator.validate(s);
      if (valid !== true) throw Error(valid.err.msg);
      return pretty(
        new XMLParser({
          ignoreAttributes: false,
          processEntities: false,
          parseTagValue: false,
        }).parse(s),
      );
    }
    case 48:
      return option === "Decode"
        ? decode(s)
        : btoa(
            Array.from(new TextEncoder().encode(s), (b) =>
              String.fromCharCode(b),
            ).join(""),
          );
    case 49: {
      const parts = s.trim().split(".");
      if (parts.length !== 3) throw Error("Expected header.payload.signature");
      return pretty({
        header: JSON.parse(decode(parts[0])),
        payload: JSON.parse(decode(parts[1])),
      });
    }
    case 50: {
      const result = [];
      const re = new RegExp(extra, option);
      for (const m of s.matchAll(re)) {
        result.push({ index: m.index, text: m[0], groups: m.slice(1) });
        if (result.length === 500) break;
      }
      return result.length ? pretty(result) : "No matches";
    }
    case 51:
    case 52:
    case 53: {
      const prettier = await import("prettier/standalone");
      const plugins =
        id === 51
          ? [await import("prettier/plugins/html")]
          : id === 52
            ? [await import("prettier/plugins/postcss")]
            : [
                await import("prettier/plugins/babel"),
                await import("prettier/plugins/estree"),
              ];
      return prettier.format(s, {
        parser: id === 51 ? "html" : id === 52 ? "css" : "babel",
        plugins,
        tabWidth: option === "4 spaces" ? 4 : 2,
      });
    }
    case 54: {
      const { Parser } = await import("htmlparser2");
      let last = 0,
        out = "";
      function compact() {
        const { startIndex: a, endIndex: b } = parser;
        out +=
          s.slice(last, a) +
          s
            .slice(a, b + 1)
            .replace(/("[^"]*"|'[^']*')|\s+/g, (m, q) => q || " ")
            .replace(/ >$/, ">");
        last = b + 1;
      }
      const parser = new Parser({
        onopentag: compact,
        oncomment(data) {
          if (!/^\[if|^!/.test(data)) {
            out += s.slice(last, parser.startIndex);
            last = parser.endIndex + 1;
          }
        },
      });
      parser.end(s);
      return out + s.slice(last);
    }
    case 55:
      return (await import("csso")).minify(s).css;
    case 56:
      return (await import("terser")).minify(s).then((x) => x.code || "");
    case 57:
      return (await import("sql-formatter")).format(s, {
        language: option as "sql",
        keywordCase: "upper",
      });
    case 58:
      return Array.from({ length: Number(option) }, () =>
        crypto.randomUUID(),
      ).join("\n");
    case 59:
      return Array.from(
        new Uint8Array(
          await crypto.subtle.digest(option, new TextEncoder().encode(s)),
        ),
        (b) => b.toString(16).padStart(2, "0"),
      ).join("");
    case 60: {
      const parts = s.trim().split(/\s+/);
      if (
        parts.length !== 5 ||
        parts.some(
          (p, i) =>
            p !== "*" &&
            (!/^\d+$/.test(p) ||
              +p > [59, 23, 31, 12, 6][i] ||
              +p < ([2, 3].includes(i) ? 1 : 0)),
        )
      )
        throw Error("Use * or a number in range for each field.");
      return parts.join(" ");
    }
    case 61: {
      const d = new Date(
        option === "ISO date"
          ? s
          : Number(s) * (option === "Seconds" ? 1000 : 1),
      );
      return (
        d.toISOString() +
        "\nSeconds: " +
        d.getTime() / 1000 +
        "\nMilliseconds: " +
        d.getTime()
      );
    }
    case 62:
      return option === "Decode"
        ? decodeURIComponent(s)
        : encodeURIComponent(s);
    case 63:
      return (await import("diff")).createTwoFilesPatch(
        "Before",
        "After",
        s,
        extra,
      );
    case 64:
    case 65:
      return (await import("marked")).marked.parse(s);
    default:
      throw Error("Unknown operation");
  }
}
