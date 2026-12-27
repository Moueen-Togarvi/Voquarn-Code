# Voquarn Code

This is a multi-page agency website for Voquarn Code, built with Next.js App Router, TypeScript, and Tailwind CSS.

## Features

- **Homepage and route tree**: Home, About, Services, Portfolio, Blog, Blog Post, and Contact.
- **Reusable components**: Sticky navbar, hero, service cards, portfolio filter, testimonials, footer, and floating WhatsApp CTA.
- **API routes**: Contact, meeting, and career application forms. Each one is delivered by email and nothing is stored.
- **Tailwind CSS 4**: Custom visual system with responsive layouts.
- **Markdown content**: Everything on the site is read from `content/`. There is no database or admin panel.

## Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in the values you want to use.

- `RESEND_API_KEY`: Required for form delivery. Without it the contact, meeting,
  and career forms return an error, because email is the only copy.
- `CONTACT_TO_EMAIL`: Where form submissions go. Defaults to the email in
  `content/site/settings.md`.
- `CONTACT_FROM_EMAIL`: Sender address, on a domain verified in Resend.

### 3. Development

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

### 4. Quality Checks

```bash
npm run lint
npm run build
```

## Editing Content

Edit the Markdown files and deploy; the build fails if a file is malformed.

| Files | What they control |
| --- | --- |
| `content/site/services/*.md` | Services, deliverables, packages, and prices |
| `content/site/portfolio/*.md` | Portfolio projects |
| `content/site/team/*.md` | Team members |
| `content/site/testimonials/*.md` | Client reviews. The homepage card shows up to 4 lines of `excerpt`, or of the full review when there is no `excerpt` |
| `content/site/faq/*.md` | Questions and answers |
| `content/site/careers/*.md` | Open roles (`id` is the number in the page URL) |
| `content/site/stats.md` | Homepage numbers |
| `content/site/client-logos.md` | Homepage client logos |
| `content/site/settings.md` | Email, phone, WhatsApp, location, and social links |
| `content/blogs/*.md` | Blog articles |

To add an entry, copy an existing file and change it. For services and
portfolio projects, the file name becomes the page URL. `order` controls the
position in lists. Put images in `public/uploads/` and refer to them as
`/uploads/name.png`.

## Project Structure

- `src/app/`: App Router pages and API routes.
- `src/components/`: Shared UI and layout components.
- `content/`: Site content and blog articles in Markdown.
- `src/lib/site-content.ts`: Reads and validates `content/site`.
