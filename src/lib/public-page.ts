import { lookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import ipaddr from "ipaddr.js";
export function publicURL(raw: string) {
  const url = new URL(raw);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.port ||
    url.username ||
    url.password ||
    url.hostname.startsWith("[") ||
    ipaddr.isValid(url.hostname) ||
    !url.hostname.includes(".") ||
    url.hostname.endsWith(".local") ||
    url.hostname.endsWith(".localhost")
  )
    throw Error("Use a public site URL on a standard port.");
  url.hash = "";
  return url;
}
type Page = { status: number; html: string; location?: string };
async function requestPage(url: URL, signal: AbortSignal): Promise<Page> {
  const addresses = await lookup(url.hostname, { family: 4, all: true });
  if (
    !addresses.length ||
    addresses.some((a) => ipaddr.parse(a.address).range() !== "unicast")
  )
    throw Error("This address is not public.");
  signal.throwIfAborted();
  // Pin the validated address for this connection. Keep the hostname for TLS and Host.
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;
    const req = client.get(
      url,
      {
        agent: false,
        family: 4,
        lookup: (_name, _options, cb) => cb(null, addresses[0].address, 4),
        signal,
        headers: {
          "User-Agent": "Voquarn-Page-Check/1.0",
          Accept: "text/html",
          "Accept-Encoding": "identity",
        },
      },
      (res) => {
        const status = res.statusCode || 0;
        if (
          [301, 302, 303, 307, 308].includes(status) &&
          res.headers.location
        ) {
          resolve({ location: res.headers.location, status, html: "" });
          res.destroy();
          return;
        }
        if (
          status < 200 ||
          status >= 300 ||
          !/^text\/html\b/i.test(res.headers["content-type"] || "")
        ) {
          reject(Error("No usable HTML"));
          res.destroy();
          return;
        }
        let size = 0;
        const chunks: Buffer[] = [];
        res.on("data", (chunk: Buffer) => {
          size += chunk.length;
          if (size > 1000000) {
            reject(Error("Too large"));
            res.destroy();
          } else chunks.push(chunk);
        });
        res.on("error", reject);
        res.on("aborted", () => reject(Error("Interrupted")));
        res.on("end", () =>
          resolve({ status, html: Buffer.concat(chunks).toString("utf8") }),
        );
      },
    );
    req.on("error", reject);
  });
}
export async function getPublicPage(raw: string) {
  const signal = AbortSignal.timeout(8000);
  let url = publicURL(raw);
  for (let i = 0; i <= 3; i++) {
    const page = await Promise.race([
      requestPage(url, signal),
      new Promise<never>((_, reject) =>
        signal.addEventListener("abort", () => reject(Error("Timeout")), {
          once: true,
        }),
      ),
    ]);
    if (!page.location)
      return { html: page.html, status: page.status, redirects: i };
    url = publicURL(new URL(page.location, url).href);
  }
  throw Error("Too many redirects");
}
