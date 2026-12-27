# SEO, AEO, GEO and crawler file audit

Scope: repository configuration, local sample preview, and read-only checks of https://www.voquarn.com. Changes below are local and have not been deployed.

## Verified

| Area | Evidence |
| --- | --- |
| robots.txt | Live HTTP 200, text/plain. General crawler group plus 14 named AI crawler groups; admin/API restrictions repeated in each group. Search and training permissions retain the existing site policy. |
| sitemap.xml | Live HTTP 200, 296 URLs. Canonical origin is https://www.voquarn.com. Local preview has 297 URLs because its CMS data is sample data. |
| llms.txt | Live HTTP 200, text/plain, with studio identity, services, prices, FAQ, portfolio and page links. |
| Metadata | Sampled local home, About, CEO, Contact, Services and Blog pages have one h1, titles and parseable JSON-LD. Canonical origin is consistent. |
| Private/demo pages | Admin login has noindex in HTML and HTTP headers. Sample page has noindex metadata. |
| Live regression checks | Blog page 2 has a distinct title/canonical; filtered search is noindex; out-of-range archives return 404; CRM schema and llms.txt specify monthly billing. |
| Publication tests | All 158 published articles are included by sitemap generation; 115 are marked reviewed. This is not a factual review of every article. |
| Failure handling | Existing regression tests verify DB outages do not become successful empty data, false service 404s, or partial successful sitemaps. |

## Fixed locally

- Linked CEO ProfilePage.mainEntity to the Person entity. Organization founder and article author now reference the same /ceo#person identity.
- Added Voquarn Games and the home page to llms.txt links. Tool count now comes from the catalog rather than a hardcoded number.
- Added noindex/nofollow metadata and X-Robots-Tag across the local sample preview, including its discovery files. This applies only when NODE_ENV=development and VOQUARN_LOCAL_PREVIEW=1; production indexing remains enabled.
- Added regression assertions for profile linkage and the preview/production indexing distinction.

Validation passed: npm run seo:check; npx tsc --noEmit --incremental false; ESLint on changed files; live tests/seo-public-routes.ts. Local HTTP checks confirmed the profile link, preview noindex headers and new Games link.

## Pending / limits

- HTTPS apex currently returns 307 to https://www.voquarn.com/. HTTP apex returns 308 to HTTPS apex. App configuration already specifies a permanent redirect; the upstream hosting/domain redirect should be changed to 301 or 308. Hosting settings were not changed.
- Live HTTP 200 responses may be cached; they do not prove the previously quota-blocked database has recovered. Dynamic sitemap and llms.txt refreshes still depend on that database.
- Search Console indexing, selected canonicals, manual actions, rankings and AI citations were not verified. No submission or deployment was performed.
- No new generic social preview image was added: existing metadata intentionally omits generic OG artwork. Article-specific previews remain supported.

## AEO/GEO interpretation and references

There is no need to invent seo.txt, aeo.txt or geo.txt files for Google AI visibility. Google's AI guidance uses normal crawlability, indexing, useful content and accurate structured data; it does not require special AI text files. llms.txt is a complementary agent-facing convention, not a ranking or citation guarantee.

- [Google AI search guidance](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
- [Google ProfilePage structured data](https://developers.google.com/search/docs/appearance/structured-data/profile-page)
- [OpenAI crawler controls: search versus training](https://developers.openai.com/api/docs/bots)
- [llms.txt specification](https://llmstxt.org/)
