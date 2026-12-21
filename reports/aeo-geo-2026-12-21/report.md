# Voquarn Code AEO and GEO work record

Voquarn Code builds websites, apps, games, SaaS and business software from Bahawalnagar, Pakistan for local and international clients. The strongest immediate opportunity is to repair discovery and improve the software demo enquiry journey. Six homepage links were broken, suite pages quoted a school package, and demo requests lost the selected software name.

Work began on 21 December 2026, Asia/Karachi. Source repository and public HTTP responses were available. No fresh authenticated Search Console, analytics, hosting or consumer AI account results were available. Local edits and production build are complete. Publication status must be checked after the Git push. No rankings, indexing gains or new leads have been measured.

## Starting evidence and business facts

| Fact | Wording supported by evidence | Source checked on 21 December | Confidence and gap |
| --- | --- | --- | --- |
| Identity | Voquarn Code, also Voquarn | Homepage, About, site identity schema | High |
| Domain | https://www.voquarn.com | site-url.ts and production canonical tags | High |
| Base | Bahawalnagar, Punjab, Pakistan | Contact and site summary | High for city, no office coordinates verified |
| Contact | hello@voquarn.com, +92 324 1940988 | Contact and llms.txt | High |
| Offer | Websites, apps, games, SaaS and AI automation | Homepage and seven service pages | High |
| Buyers | Businesses needing a digital product or operational software | Service descriptions, packages and suites | High, no audience size data |
| Market | Pakistan and international clients | Homepage, FAQ and site summary | High, no market revenue breakdown |
| Price | Clinic and hospital packages each show PKR 2,000 / USD 7 per month | Production CRM page and matching package IDs | Observed starting prices only, final scope remains subject to quote |
| Conversion | Inquiry, meeting request and WhatsApp | Contact and service links | Accepted form request differs from booking confirmation or sale |
| Proof | Four published portfolio projects | /portfolio and linked project pages | Published examples, no new client outcomes verified |
| Delivery process | Discover, design, build, launch and care | Homepage and terms | Documented process |
| Hours | Contact says Monday to Saturday | /contact | Precise opening hours were only in hardcoded schema |
| Claims needing evidence | Four-hour demo, typical reply time, production support and healthcare compatibility | CRM marketing, footer, contact and suite pages | Existing claims need business evidence, no new guarantee added |

The repo contains an August Search Console workbook with 722 page rows and 280 query rows. Its chart runs 29 May through 28 August 2026. It cannot provide the last 28 complete days or the preceding comparable period for this kickoff. Old notes about traffic losses are historical, and no penalty diagnosis is made.

## Inventory and baseline

Both production and the local production build return HTTP 200 for all 296 unique sitemap entries. Titles, descriptions and canonical URLs were unique across those entries in this crawl. All 158 published articles have incoming links when the 14 blog archive pages are included. The six short solution URLs returned production 404 and now return local 308 to their correct canonical pages.

The inventory includes 296 sitemap URLs, 13 additional archive pages, one filtered archive and six legacy solution paths, for 316 rows. Public support files and alternate hosts were checked separately. Private routes, unbounded filters and external destinations were excluded from the crawl. A deliberately filtered archive is noindex and points to /blog, which is expected. Root trailing slash normalization is equivalent.

This demonstrates access and technical eligibility. It does not confirm Google's index, chosen canonical or any engine's recommendations. The user's previous 923-URL 404 screenshot has no affected URL list. The six observed broken links are the only historical-style URLs resolved by this change.

Read live-inventory.csv and local-inventory.csv for each URL's status, purpose, metadata, H1, discovery path, contact action and markup types. Template sampling covered home, services, suites, blog/archive, tools, portfolio, about, contact, policies and careers. Core copy and links are in initial server HTML.

## Changes and acceptance results

| Change | Location | Result |
| --- | --- | --- |
| Use canonical suite slugs in homepage links | src/app/(site)/page.tsx | Six links point directly to existing pages |
| Recover six old short suite links | next.config.ts | Six permanent 308s, exact equivalent destinations |
| Answer buyer questions and use precise suite descriptions | src/lib/suites.ts | All six suites have useful decision or demo guidance |
| Show only matching CMS package prices | src/app/(site)/solutions/[slug]/page.tsx | Clinic and hospital resolve their own package IDs. Others request scoped quotes |
| Identify each suite as a Service | Same template | Stable provider and page IDs, visible name and description. No fabricated rating |
| Preserve selected demo in the editable inquiry | contact-panel.tsx and contact-form.tsx | Clinic and lab prefills work, unknown suite falls back to blank |
| Preserve calculator quote transfer | Same components | Editable estimate survives navigation from tools |
| Remove fictional ticket activity | contact-form.tsx | Real preparation guidance replaces fake queue ages |
| Record accepted leads in existing Google Analytics | pixels.ts and both form handlers | generate_lead carries form type only. No names, emails or message body |
| Remove unsupported structured facts | schema.ts | Removes exact office coordinates, hours, payment methods, vague price band and service stock claims |
| Make contact purpose clear | src/app/(site)/contact/page.tsx | Quote, demo and meeting actions described plainly |

The clinic, hospital and lab pages were chosen because their current discovery, pricing and contact defects are directly evidenced. This prioritization is not based on fresh traffic or revenue data. Complete rendered revisions, URLs, titles, meta descriptions, internal links and evidence gaps are in priority-page-copy.md. Existing brand layout and fonts remain in use.

Production build and its SEO, CMS outage, publication, archive recovery and crawler-group checks pass. All changed files pass targeted ESLint. Full repository lint remains at 15 errors and 781 warnings in existing tools and vendored runtime assets. This is recorded as an existing limitation, not a clean lint result.

Local HTTP checks cover 296 sitemap destinations and the six redirects. Browser checks at 1440px and 390px cover layout, editable demos, an unknown suite, calculator transfer, controlled failure, and successful inquiry. Successful inquiry produces one generate_lead event. Failure produces none. Browser network interception prevents real messages and blocks external telemetry. Meeting success uses the same function with meeting_request, but a real booked meeting and external analytics ingestion are unverified. Structured data JSON parses and values match rendered content. Google's hosted Rich Results Test was not run. No field Core Web Vitals data was available.

## Discovery questions and research

query-map.csv freezes 25 unbranded questions and three branded controls. Weekly sample is Q03, Q06, Q11, Q18 and Q25. English, Pakistan context and web retrieval are the target settings. Use a fresh conversation for each consumer test when available, recording actual model and location. Google query wording is frozen in the CSV.

Six public research queries were run. Their raw outputs are saved as research-1.txt through research-6.txt. They are research-tool results, not Google first-ten observations or ChatGPT, Claude or Gemini answers. No consumer platform score has been invented. visibility-baseline.csv contains the exact questions with unmeasured rows for ChatGPT Search, Claude web search, Gemini, Google organic, Google AI Overview and Google AI Mode.

| Question and evidence | Observed provider example | Gap addressed on Voquarn | Success check |
| --- | --- | --- | --- |
| Lab software with analyser connections | [Techohash](https://www.techohash.com/laboratory-management-software/) describes equipment protocols and sample workflows | Ask for instrument model and sample data, describe mismatch review | Buyer can identify required compatibility evidence before quote |
| Lab tracking and report verification | [Automedic](https://automedic.com.pk/laboratory-software) describes barcode tracking and a monthly starting plan | Keep lab pricing scoped rather than displaying the school offer | No unrelated price is presented |
| Clinic records and appointments | [ClinicCare](https://cliniccare.com.pk/) describes the progression from booking to clinical notes and billing | Explain clinic versus inpatient hospital needs | Buyer can choose a demo using a specific workflow |
| Hospital pharmacy and ward billing | [Techohash hospital page](https://www.techohash.com/) presents named modules | Add a discharge-bill review exercise and link to lab workflow | Demo request includes the intended system |

Techohash and Automedic appeared across related searches. ClinicCare appeared in the clinic search sets. These are relevant comparison candidates, not a market-ranking claim. No product performance or customer satisfaction was independently verified. Some SehatPro, Medisync and LinkedIn fetches failed, so their snippets were not used as evidence for published changes.

## Crawler policy and platform interpretation

Existing crawler preferences were preserved. Each dedicated group repeats private-path exclusions. The application already supports public discovery, sitemap, canonical metadata and readable HTML.

[OpenAI's crawler documentation](https://platform.openai.com/docs/bots) distinguishes search access from training. [Anthropic's documentation](https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler) distinguishes search and user retrieval. Neither distinction requires enabling training to pursue visibility.

[Google's AI features guidance](https://developers.google.com/search/docs/appearance/ai-features) describes search eligibility and useful accessible content. [Google's crawler documentation](https://developers.google.com/crawling/docs/crawlers-fetchers/google-common-crawlers) documents Google-Extended separately. No special AI schema or llms.txt requirement is claimed.

The current account-specific Search Console generative controls, inherited settings, indexing status, manual actions and report availability remain unverified. A guessed help URL could not be opened and is not relied on. Autocomplete was not requested or tested.

## Independent evidence opportunities

No outreach was sent and no profile was created.

| Opportunity | Relevance and required evidence | Contact route | Draft |
| --- | --- | --- | --- |
| [PSEB directory](https://www.pseb.org.pk/) | Pakistani software business identity. Establish registration eligibility and company evidence first | Official registration support | We are Voquarn Code, a software studio in Bahawalnagar. Please confirm the registration category and supporting documents required for an accurate company listing. |
| [Clutch](https://clutch.co/get-listed) | Verifiable agency profile and voluntary client references. Supply approved scope, project dates and genuine customer permission | Create a free provider profile | We would like to publish a factual Voquarn Code profile with approved project descriptions. Please advise on collecting voluntary reviews from clients who worked directly with us. |

These are prospective verification channels, not endorsements or proof of existing membership. The official PSEB page and Clutch listing page were opened. P@SHA access failed, so no eligibility claim is made. A public healthcare case study needs actual client permission and sanitized evidence before publication.

## Calendar and measurement

| Date | Work and dependency | Status |
| --- | --- | --- |
| 21 December 2026 | Audit, facts, crawl, local fixes, three page revisions, tests and query lock | Completed locally |
| After authorized push | Observe actual production deployment and rerun changed-route acceptance | Pending hosting deployment |
| 28 December 2026 | Day 7 sample, five frozen questions per available surface, index/lead review | Unmeasured |
| 4 January 2027 | Day 14 sample and compare eligible pages | Unmeasured |
| 11 January 2027 | Day 21 sample and evidence review | Unmeasured |
| 20 January 2027 | Day 30 full query set and like-period analytics comparison | Unmeasured |

These dates use elapsed days after kickoff. They are a calendar, not scheduled automation. Record the actual live date because exposure may start after kickoff. results.csv leaves later results unmeasured. Planned baseline coverage is 0/25 per consumer surface. Mention, citation, recommendation and lead conversion rates are N/A because their denominators are unavailable. No effect is attributed to these edits.

## Remaining actions and rollback

First confirm the hosting deployment and fix the hosting-level apex 307 to a permanent redirect. Second obtain current authorized Search Console and analytics exports to identify actual excluded URLs and measure accepted leads. Third obtain permission for a specific working software demonstration or customer case study. These actions address observed redirect, data and proof gaps.

No bulk reindexing or sitemap submission was performed without account access. Never redirect all unknown 404s to the homepage. Do not promise indexing or recommendations.

The source diff contains all local implementation edits. After this commit is published, a Git revert of this commit restores its previous behavior without resetting unrelated work. Check current changes first, revert on a review branch, run the build and deploy through the usual process. Database records and robot training preferences were not edited.

Use project-record.json when resuming. It stores the domain, locked questions, tested settings, changed routes, unresolved issues and next measurement date.

