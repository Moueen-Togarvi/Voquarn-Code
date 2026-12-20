# Voquarn Tools Platform Plan

## Product direction

Build one `/tools` hub with SEO-friendly routes at `/tools/[tool-slug]`. Every tool should feel like Voquarn: warm paper background, editorial typography, precise borders, and the orange-to-violet accent gradient. Processing stays in the browser wherever possible; files should never leave the device unless a future tool explicitly requires it.

## Rollout

1. **Foundation:** tools index, category filters, shared tool shell, upload/dropzone, progress, result/download states, privacy note, related-tools module, JSON-LD and metadata.
2. **Wave 1:** Image Compressor, Image Resizer, JPG to PNG, PNG to JPG, HEIC to JPG, PDF Merger, JPG to PDF, QR Code Generator, Word Counter, Invoice Generator.
3. **Wave 2:** Background Remover, Image to Text, Passport Photo Maker, PDF Splitter, PDF Compressor, Video to MP3, Video Compressor, Resume Builder.
4. **Wave 3:** developer utilities, design/CSS generators, remaining media tools, and local-AI tools after device-performance testing.

## Reusable tool-page structure

- Breadcrumb: Home / Tools / Category / Tool
- Small “Runs in your browser” eyebrow and a direct H1
- One focused workspace card: input → options → primary action → output
- Clear states: empty, dragging, processing, success, error, unsupported file
- “Your files stay on your device” reassurance below the workspace
- Short how-to, FAQ, related tools, and internal links for SEO

## Technical guardrails

- Use Web APIs, Web Workers, IndexedDB, Canvas, PDF.js/pdf-lib, and FFmpeg.wasm by category.
- Lazy-load heavy libraries only after the user starts a tool.
- Never claim all AI tools are universally free: model download size, RAM, GPU, browser support, and model licenses need explicit messaging.
- Keep an adapter interface per tool so the UI is shared while processing logic is isolated.
- Measure Core Web Vitals and bundle size before adding local AI models.

## Business and SEO

Start with utility and image tools because they are fast to ship and create reusable infrastructure. Each route needs a unique title, description, FAQ schema, canonical URL, useful introductory copy, and links to adjacent tools. Add ads only outside the primary workspace so the conversion path stays clean.

## Sample direction

`/tools/image-compressor` is the reference implementation: compact editorial hero, large drag-and-drop workspace, quality slider, before/after metadata, and a single orange “Compress image” action. All later tools should reuse this shell and change only their options and processor.
