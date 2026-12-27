import type { NextConfig } from "next";
import blogRedirects from "./content/blog-redirects.json";
import { SUITES } from "./src/lib/suites";

const imageHosts = (process.env.IMAGE_REMOTE_HOSTS || "images.unsplash.com,api.dicebear.com")
  .split(",")
  .map((host) => host.trim().toLowerCase())
  .filter((host) => /^[a-z0-9.-]+$/.test(host));

const adsterraOrigin = "https://bauval.org";
const adsterraFrameOrigin = "https://cdn.cloudvideosa.com";

const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : ""} https://connect.facebook.net https://analytics.tiktok.com https://www.googletagmanager.com https://va.vercel-scripts.com`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: ${imageHosts.map((host) => `https://${host}`).join(" ")} https://www.facebook.com https://www.googletagmanager.com https://*.google-analytics.com https://*.public.blob.vercel-storage.com`,
  "font-src 'self' data:",
  "media-src 'self' blob: https://*.public.blob.vercel-storage.com",
  "connect-src 'self' https://www.facebook.com https://analytics.tiktok.com https://*.ingest.sentry.io https://www.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com https://analytics.google.com/g/collect https://stats.g.doubleclick.net/g/collect https://www.google.com https://vercel.com https://va.vercel-scripts.com https://*.public.blob.vercel-storage.com",
  "frame-src 'self' https://www.google.com https://www.openstreetmap.org",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
  "base-uri 'self'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "object-src 'none'",
  "upgrade-insecure-requests",
].join("; ");
const adsterraContentSecurityPolicy = contentSecurityPolicy
  .split("; ")
  .map((directive) =>
    directive.startsWith("script-src ") || directive.startsWith("connect-src ")
      ? directive + " " + adsterraOrigin
      : directive.startsWith("frame-src ")
        ? directive + " " + adsterraOrigin + " " + adsterraFrameOrigin
        : directive,
  )
  .join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  ...(process.env.NODE_ENV === "production"
    ? [
        {
          key: "Strict-Transport-Security",
          value: "max-age=63072000; includeSubDomains; preload",
        },
      ]
    : []),
];

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  outputFileTracingIncludes: {
    // Article bodies are read from the Markdown files; every other blog
    // consumer (listing, sitemap, llms.txt, static params) reads the prebuilt
    // index instead, so both have to ship with the deployment.
    "/*": ["./content/blogs/**/*.md", "./content/blog-index.json"],
  },
  allowedDevOrigins: ["127.0.0.1"],
  turbopack: {
    root: process.cwd(),
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2_592_000,
    remotePatterns: [...imageHosts, "*.public.blob.vercel-storage.com"].map((hostname) => ({ protocol: "https" as const, hostname })),
  },
  experimental: {
    optimizePackageImports: ["lucide-react"],
  },
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "voquarn.com" }],
        destination: "https://www.voquarn.com/:path*",
        // Signal the preferred permanent host with 308. A hosting-level
        // domain redirect can run before this rule; verify the live response.
        // Next.js accepts `permanent` or `statusCode`, not both.
        permanent: true,
      },
      { source: "/blogs/:path*", destination: "/blog/:path*", permanent: true },
      // Recover the short links previously published on the homepage.
      ...SUITES.filter(({ id, slug }) => id !== slug).map(({ id, slug }) => ({
        source: `/solutions/${id}`,
        destination: `/solutions/${slug}`,
        permanent: true,
      })),
      // The original tools directory used the singular `/tool/:slug` form.
      // Keep those already-discovered URLs from becoming 404s after the
      // directory moved to the canonical `/tools/:slug` routes.
      { source: "/tool/:path*", destination: "/tools/:path*", permanent: true },
      { source: "/services/game-development", destination: "/services/game-dev", permanent: true },
      { source: "/services/web-development", destination: "/services/web-dev", permanent: true },
      { source: "/services/app-development", destination: "/services/app-dev", permanent: true },
      // Consolidate matching retired articles into substantive guides. Other
      // retired URLs return 404 instead of redirecting to an unrelated page.
      ...Object.entries(blogRedirects).map(([source, destination]) => ({
        source: `/blog/${source}`,
        destination: `/blog/${destination}`,
        permanent: true,
      })),
    ];
  },
  async headers() {
    // Cloudflare (proxied in front of the apex) was caching robots.txt and
    // sitemap.xml for days, even after the origin started returning a redirect
    // — leaving Googlebot pointed at a stale copy. `no-cache` still allows a
    // 304 revalidation and `must-revalidate` blocks stale-if-error fallbacks,
    // so a fresh response is fetched every time without giving up conditional
    // requests entirely. `CDN-Cache-Control` is honoured by Cloudflare and
    // Vercel independently of the browser directive.
    const seoNoCache = [
      { key: "Cache-Control", value: "public, max-age=0, must-revalidate, no-cache" },
      { key: "CDN-Cache-Control", value: "no-store" },
      { key: "Cloudflare-CDN-Cache-Control", value: "no-store" },
    ];

    return [
      {
        source: "/:path*",
        headers: [
          ...securityHeaders,
          ...(process.env.NODE_ENV === "development" && process.env.VOQUARN_LOCAL_PREVIEW === "1"
            ? [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]
            : []),
        ],
      },
      {
        source:
          "/((?!blog(?:/|$)|tools(?:/|$)|tool-runtime(?:/|$)|image-inference\\.js(?:/|$)).*)",
        headers: [
          { key: "Content-Security-Policy", value: contentSecurityPolicy },
        ],
      },
      {
        source: "/blog/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: adsterraContentSecurityPolicy,
          },
        ],
      },
      {
        source: "/tools/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: adsterraContentSecurityPolicy,
          },
        ],
      },
      {
        source: "/:runtime(tool-runtime|image-inference.js)/:asset*",
        headers: [{ key: "Content-Security-Policy", value: "default-src 'none'; script-src 'self' 'wasm-unsafe-eval'; connect-src 'self'; worker-src 'self'; frame-ancestors 'none'" }],
      },
      {
        source: "/robots.txt",
        headers: seoNoCache,
      },
      {
        source: "/sitemap.xml",
        headers: seoNoCache,
      },
      {
        source: "/llms.txt",
        headers: seoNoCache,
      },
      {
        source: "/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/api/admin/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
      {
        source: "/api/auth/:path*",
        headers: [
          { key: "Cache-Control", value: "private, no-store, max-age=0" },
          { key: "X-Robots-Tag", value: "noindex, nofollow" },
        ],
      },
    ];
  },
};

export default nextConfig;
