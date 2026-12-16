---
title: "Ecommerce Semantic Search for Product Catalogues"
slug: "ecommerce-semantic-search"
description: "Combine exact product codes, filters and semantic matching in an online store. Use a realistic set of shopping queries to measure relevance."
category: "AI & Automation"
targetKeyword: "ecommerce semantic search"
secondaryKeywords: "product embeddings, hybrid search, catalogue ranking"
readTime: "5 min read"
publishedAt: "2026-12-16"
status: "published"
byline: "studio"
cornerstone: true
---

A shopper types “quiet shoes for a night shift” into a store that sells footwear under names like Cloud Walk 3 and Avenue Slip On. An exact keyword search might find neither. **Ecommerce semantic search** can bring related products into the results, provided the catalogue contains evidence about the features the shopper cares about.

Now imagine a second shopper pastes the code CW3-42-BLK. They already know what they want. Returning a collection of vaguely similar shoes would waste their time. A useful catalogue search handles both requests and knows which instructions it must preserve.

## Read the queries before choosing a model

Take a small, authorised sample of search terms with personal details removed. Ask a merchandiser to sort them by what a customer is trying to accomplish. A product name, a replacement part, a gift idea and a complaint about an earlier order all require different responses.

For a footwear store you might see these requests in the same afternoon.

- A precise stock code copied from a box.
- A brand name with a common spelling mistake.
- Black work shoes in size 42 under a specific price.
- Something comfortable for standing behind a counter all day.
- A replacement lace for a discontinued model.

The stock code should lead to an exact lookup. The price and size should become explicit filters where recognised. Descriptions of a job or occasion are good candidates for meaning-based retrieval. A discontinued accessory may need a compatibility table maintained by someone who knows the products.

## Give each product an honest description

Read the searchable text for two similar shoes. If both descriptions promise exceptional comfort and a premium experience, a model has little evidence to distinguish them. Ask the merchandising team what they would tell a customer comparing the pair in person.

Replace vague claims with verified attributes. A removable insole, a soft rubber outsole and a padded heel describe three different properties. Keep a measurement or supplier reference where a claim needs support. If nobody has tested noise on a particular floor, avoid promising a silent shoe.

Include stable text such as category, material and intended use in the description you embed. Store changing facts such as inventory, region and current price in fields the application can check at query time. A sale ending at midnight should not require every product description to be converted into a new vector.

## Combine exact and semantic retrieval

An embedding represents text as numbers that can be compared for similarity. The [OpenAI embeddings guide](https://developers.openai.com/api/docs/guides/embeddings) explains the basic representation. A similar description can suggest a useful product even when the title contains none of the words the shopper typed.

Keep a lexical search alongside the vector search. It can preserve identifiers, rare product names and exact phrases. The [Elastic hybrid search guide](https://www.elastic.co/docs/solutions/search/hybrid-search) describes ways to combine results from different retrieval methods. Avoid adding two raw scores without checking whether their scales are comparable.

Try a small example on paper. The exact search returns three shoes named Night, Shift and Cloud. The semantic search returns Cloud, Avenue and Shift. Cloud and Shift appear in both lists. Look at the actual products before deciding how much weight their overlap deserves. A model called Night could simply be a colour variant.

## Where should filters apply?

Consider a shopper asking for black shoes in size 42 with a maximum price of 8,000 rupees. A matching parent product might have black in size 41 and blue in size 42. The size and colour both exist somewhere in the product family, but the requested combination is unavailable.

1. Resolve size and colour against the same sellable variant.
2. Check price using the shopper’s current currency and market.
3. Verify availability before displaying a purchase action.
4. Group matching variants back into readable product cards.

If no variant satisfies the constraints, say which condition is limiting the result. Offer a separate option to see other colours or request a stock alert. Quietly dropping the price ceiling teaches shoppers that filters are unreliable.

## Measure whether the first page improved

Ask a reviewer to mark products as useful, acceptable alternatives or irrelevant for each query. Reserve several examples for testing after tuning. Include awkward requests where the correct result is empty. A system that always returns something can look impressive until a shopper asks for a part that does not fit.

Suppose the previous search returned at least one useful item in the first five results for 31 of 50 requests. A new version succeeds on 38. That is an improvement from 62% to 76%. Now inspect the seven net gains and every loss. If four exact stock codes stopped working, the combined score hides a regression worth fixing.

The [retrieval evaluation guide](/blog/retrieval-evaluation-metrics) explains how to distinguish finding the right items from placing them near the top. For a retail test, add a count of invalid variants and out-of-budget results.

## Launch with a way to explain bad matches

Let staff open a result and see whether it came from an exact code, a description or both. A merchandiser who discovers that a shoe matched because of an inaccurate supplier description can fix the source. An engineer who sees two incompatible variants merged can fix the filter.

Start with a single product family and monitor reformulated queries, successful product visits and returned items. A customer who immediately types the same phrase with a different spelling may be telling you something about the first page.

For a broader [ecommerce implementation](/services/ecommerce), keep catalogue updates and search indexing on the same release checklist. If descriptions are translated, run the [localisation checks](/blog/ai-translation-quality) on the actual product terms. The customer should be able to find the same shoe by code, purpose or a familiar phrase in their own language.
