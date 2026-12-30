---
title: "AI Invoice Extraction with a Reviewable JSON Schema"
slug: "ai-invoice-extraction"
description: "Extract invoice fields into structured JSON, check totals and duplicate references, and route uncertain documents to a reviewer with source evidence."
category: "AI & Automation"
targetKeyword: "AI invoice extraction"
secondaryKeywords: "structured outputs, document validation, invoice OCR"
readTime: "5 min read"
publishedAt: "2026-12-16"
status: "published"
byline: "studio"
cornerstone: true
---

An invoice can pass a JSON schema check and still contain the wrong amount. A reliable **AI invoice extraction** workflow keeps the original evidence for each value, checks the arithmetic independently and gives a reviewer a way to reject a plausible mistake before it reaches the accounting system.

Consider a fictional stationery supplier. Its invoice contains a subtotal of 12,000 rupees, a discount of 500, delivery of 300 and a final amount of 11,800. A stamp near the bottom says 5,000 received. If a model returns 11,800 as the balance due, it has copied a perfectly real number into the wrong field.

## Which fields do you actually need?

Ask the person who enters invoices to show you a normal entry and an exception. Notice which fields they read from the document and which ones they look up elsewhere. A supplier name may come from the page, while the internal supplier ID usually belongs to a separate record.

Give each field one meaning. A document total includes adjustments shown on the invoice. A balance due reflects payments or credits that the document recognises. A payment instruction requires separate approval. Keeping these concepts apart prevents a single ambiguous field called amount from doing three different jobs.

- Preserve the invoice reference as text so leading zeros survive.
- Store a currency code independently of the printed symbol.
- Keep the invoice date separate from the payment deadline.
- Allow the balance to remain unknown if the payment stamp is unclear.
- Save the page number and a short supporting excerpt for disputed values.

The broader [document processing guide](/blog/ai-document-processing-automation) covers intake and review. Here we focus on the boundary between a readable invoice and a record that another system can validate.

## What should the JSON contract look like?

Start with a compact example that a reviewer can understand. This fictional record uses integer minor units and assumes two decimal places for this currency. Document that convention for each currency you accept.

```json
{
  "reference": "ST-0042",
  "currency": "PKR",
  "total_minor": 1180000,
  "paid_minor": 500000,
  "balance_minor": null,
  "payment_evidence": {
    "page": 1,
    "text": "Received 5,000"
  },
  "review_reason": "Payment stamp needs confirmation"
}
```

A required key can still accept a null value if the schema permits it. That distinction lets an application tell the difference between a missing field in a broken response and an unreadable field in a valid response. See the [JSON Schema object reference](https://json-schema.org/understanding-json-schema/reference/object) for how properties and required keys interact.

The [OpenAI Structured Outputs guide](https://developers.openai.com/api/docs/guides/structured-outputs) documents model and schema constraints. Handle refusals, failed requests and incomplete results separately. A system that turns every unsuccessful request into an empty invoice will create misleading records in the review queue.

## Reconcile the arithmetic outside the model

For the stationery example, calculate 12,000 minus 500 plus 300. The result agrees with the printed total of 11,800. If a reviewer confirms the payment belongs to this invoice, subtracting 5,000 gives a candidate balance of 6,800. Show both the printed figure and the calculated result.

Some invoices round each line while others round once at the end. Before accepting a tolerance, ask the finance team for examples and document the reason for the difference. A discrepancy that looks small on one invoice can repeat across an entire batch from the same supplier.

A label such as previous balance should also trigger a separate check. The document may include older charges alongside the new order. The arithmetic can be internally consistent while still representing a different period from the one your application expects.

Test the case where a credit appears in brackets. A parser that drops the sign can turn a reduction into an extra charge even though every digit matches the original page.

## Catch duplicate references without hiding corrections

Two suppliers can both issue invoice 0042. The same supplier can also send a revised document with the original reference. A global uniqueness rule on the printed number will mishandle both cases.

1. Match the supplier against an approved internal record.
2. Compare the reference and document type within that supplier.
3. Show prior amounts and dates when a possible duplicate appears.
4. Ask a reviewer to distinguish a repeated upload from a correction.

Keep an explicit revision link. If the second file changes the amount, a future reviewer should be able to see which record it replaced and why. Retain only the evidence your organisation needs under its document retention policy.

## Measure errors that affect the next step

Build a small evaluation set from authorised or synthetic invoices. Include clear digital files, tilted scans, handwritten annotations and credit notes. Hold back entire layouts for testing so you can see how the workflow handles an unfamiliar supplier.

Suppose 98 out of 100 invoice references are correct and only 85 balances are correct. Averaging the two hides the more consequential error. Report exact matches by field, the number of records sent for review and the number of incorrect records that would have passed without review.

Use the [AI quality monitoring approach](/blog/ai-quality-monitoring-architecture-patterns-2026) to track repeated failures by layout. A new stamp or rearranged footer can cause a sudden change even when the underlying model stays the same.

## What should the reviewer see?

Place the candidate value beside the relevant page region. Show the original text, the field label and the calculation that produced the exception. Keep an option to mark the document unreadable. Asking someone to type an invented value just to close a queue teaches the system the wrong lesson.

Before enabling an [automated workflow](/blog/ai-automation-cost-pakistan-workflow-budget-2026), run a shadow batch beside ordinary processing. Compare corrections, total reviewer time and unresolved exceptions. An extraction tool earns its place when it helps the reviewer find the 5,000 stamp and understand exactly why it matters.
