# Voquarn 100 tools: implementation progress

Last reviewed: 2026-12-21

## Catalog and routes

The 100 approved tools are registered in `src/lib/tools-catalog.ts`. The dynamic route generates one detail page and metadata entry per slug; six category landing pages use the same catalog. The public route list includes the directory, categories, and all 100 tool routes. Source-level catalog, calculation, analyzer, and developer processor tests pass.

## Tool groups

| IDs | Category | Implemented behavior | Verification |
|---|---|---|---|
| 1–20 | Website & SEO | HTML/meta generators, URL and HTML page analyzers, structured data checks, sitemap and campaign helpers. URL retrieval is rate limited and restricted to public addresses. | Analyzer, URL guard, catalog tests pass; route/browser check pending. |
| 21–40 | Business & startup | Editable feature-hour project estimates and configurable currencies; ROI, SaaS, pricing, churn, runway, margin, and other calculators. Estimates can be edited and carried into an inquiry. | Calculator fixtures pass; route/browser check pending. |
| 41–65 | Developer | JSON/CSV/XML/YAML and code transforms, formatting, encoders, regex, SQL, cron, diff, and text processing in a worker. | Processor sample and invalid-input tests pass; route/browser check pending. |
| 66–80 | UI/UX & design | Color and gradient, contrast, shadow, animation, layout, component, wave, pattern, SVG, and type-pairing previews with export. | Source-reviewed; route/browser check pending. |
| 81–92 | Image & web assets | Compression, resize, crop, format conversion, SVG trace, favicon, data URI, palette, local background removal, local 3× upscale, and OCR. Batch tools support up to 12 files. | Source-reviewed; browser and generated model/runtime checks pending. |
| 93–100 | Marketing & productivity | QR image/SVG export, signature and email HTML, email syntax check, CTA preview, word count, read-time, and WhatsApp link. | Source-reviewed; route/browser check pending. |

## Shared experience

- `/tools` has search, category navigation, favorites, and recent tools.
- Each tool has its own title, description, canonical path, breadcrumb, guidance, privacy note, and related links.
- Business estimates include print/save and editable inquiry handoff.
- Image actions show original and output preview, dimensions/size, progress, cancellation, individual downloads, and batch ZIP where relevant.
- Local AI assets are copied from pinned packages and models are checksum checked by `scripts/tools-assets.mjs` during predev/prebuild.

## Remaining release checks

1. Restore a writable, complete Node dependency tree. The active `node_modules` mount rejects npm atomic renames (`EROFS`), and external registry access fails with `EAI_AGAIN`.
2. Run TypeScript and Next build checks after dependency recovery.
3. Start the app and run `tests/tools-browser.ts` against all 100 routes; fix layout, client errors, controls, image processing, and downloads from observed failures.
4. Confirm AI model downloads and checksum validation in an environment with network access; check low-memory device behavior in browser.
5. Publish the 100 routes only after these release checks pass.

## Known release limits

- Public page checks inspect a single fetched HTML response and do not execute the target page's JavaScript.
- Email validation checks common syntax only; it does not verify a mailbox or delivery.
- Cost and schedule outputs are configurable planning estimates, not formal quotes.
- AI image tools require a first-use model download and modern browser memory/WASM support.
- Legacy routes outside the 100-tool catalog are not linked from the directory. Remove their unused client components only after checking external backlinks and redirects.
