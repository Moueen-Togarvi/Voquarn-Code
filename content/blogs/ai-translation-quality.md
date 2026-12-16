---
title: "AI Translation Quality Checks for Product Localisation"
slug: "ai-translation-quality"
description: "Evaluate AI translations in the interface where customers see them. Check placeholders, meaning, layout and terminology with a release review sheet."
category: "AI & Automation"
targetKeyword: "AI translation quality"
secondaryKeywords: "localisation testing, glossary management, multilingual UX"
readTime: "5 min read"
publishedAt: "2026-12-16"
status: "published"
byline: "studio"
cornerstone: true
---

The most useful **AI translation quality** check is to put the translated words back on the screen and ask a fluent reader to finish a task. A sentence can sound natural in a spreadsheet and still make someone press the wrong button. Start with the screens where a single verb changes what happens to the customer.

Imagine a subscription app with two actions. One stops the next renewal while keeping access until the end of the month. The other closes the account immediately. If both buttons translate into the same short expression, the customer has lost an important choice even if every individual word looks reasonable.

## Give the translator the whole decision

A string called Cancel might close a dialog, stop a delivery or end a subscription. Send the model the screen name, the object being changed and the effect of pressing the button. Include the previous and next messages when they resolve ambiguity.

For the renewal screen, describe who is acting and when access ends. Ask for a short label and a separate explanatory sentence. That gives the translator room to keep the action clear without forcing every detail into a button.

- Identify the source language and intended regional audience.
- Describe the customer’s goal on this screen.
- Mark product names and codes that must remain unchanged.
- Explain whether the action takes effect immediately or later.
- Supply an example of a translation the team has approved.

A screenshot with invented customer details can help a reviewer interpret a short label. Remove information the translator does not need. The [W3C internationalisation glossary](https://www.w3.org/TR/2024/NOTE-i18n-glossary-20241017/) is a useful starting point for agreeing on terms such as locale and language across an engineering team.

## Build a glossary around recurring disagreements

Start with ten terms that regularly cause support questions. A delivery business might distinguish a collection point, a warehouse and a customer address. A subscription product might distinguish a renewal, an invoice and an outstanding balance.

For each term, save a definition, an approved translation and one example where a different translation is required. The word charge can describe a fee or the act of billing someone. A rule that forces the same translation in both places could make a confirmation message harder to understand.

Give a named editor responsibility for glossary changes. If the team changes the preferred term for a collection point, search the checkout, delivery notification and support articles together. A shopper who sees three labels for one place may think the parcel has moved.

## Check variables and plural forms before human review

Consider the message “Your next payment of {amount} is due on {date}.” The translated sentence can move the date to the beginning. It must preserve both placeholders and their meaning. Compare the set and frequency of variables before and after translation.

Some languages select different forms based on the number shown. The [Unicode CLDR plural rules](https://cldr.unicode.org/index/cldr-spec/plural-rules) explain why copying the English pair of singular and plural messages is insufficient for many locales. Use examples for the actual language and formatting library in your application.

1. Render the message with zero, one and several items.
2. Try a large amount and a long localised date.
3. Check that the same customer name appears in the correct place.
4. Confirm that the translated link still opens the intended destination.

For right-to-left text, include a mixed example with an order code, punctuation and a phone number. Ask the reader to copy the code into a test form. That small exercise can expose a confusing visual order that a text-only check missed.

## Test the translation on the smallest screen

Open the account screen at the largest supported text size. Look at the two actions without reading the rest of the page. If the visible portion of each label ends before the word that distinguishes it, a perfectly accurate translation has become unusable.

Try a two-line label or move the explanation closer to the action. Avoid reducing the font until everything fits. The [game interface accessibility exercise](/blog/game-ui-accessibility) applies the same principle to controller menus where moving a selection can have a lasting consequence.

In an online shop, search for the translated name after publishing it to a test catalogue. If customers can read the product page but cannot find it using the words on the label, the translation has exposed a gap in [product search](/blog/ecommerce-semantic-search).

## Score by consequence and keep examples

Ask each reviewer to describe what they believe will happen after pressing the button. Compare that answer with the product behaviour. A reader who expects immediate account closure when the button only stops renewal has identified a meaning error.

Separate meaning errors from problems with tone and layout. Suppose a review of fifty strings finds six awkward phrases, two clipped headings and one reversed action. A single total of nine issues gives little guidance. The reversed action deserves attention before the team debates whether the greeting should sound more formal.

Keep the original screen, translated version, reviewer explanation and accepted correction together. Use these examples as a regression set whenever the prompt, glossary or model changes. Hold back some examples so the final comparison includes phrases the system has never seen.

## What should block a release?

Agree on release decisions with the product owner and fluent reviewers. A missing variable, a reversed choice or an amount associated with the wrong date can justify holding a screen. A stylistic preference may be suitable for the next editorial pass.

Give support staff a direct way to report a confusing translation with the screen name and language. The [support routing workflow](/blog/ai-support-ticket-routing) can send those reports to the team that maintains the glossary.

Finish by returning to the two subscription buttons. A reviewer should be able to choose the option that preserves access, explain when it ends and find their way back without committing a change. That is a concrete result the whole team can understand.
