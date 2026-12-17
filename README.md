# CryptoNestNews — Next.js

Native Next.js (App Router, TypeScript) version of the CryptoNestNews Vite/TanStack site.
Layout, fonts, colours, spacing and dark/light theme are identical to the original
(verified pixel-for-pixel at desktop and mobile widths).

## Run

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm start
```

Requires Node 18.18+ (Node 20+ recommended).

## Routes

| Route | Notes |
| --- | --- |
| `/` | Home: hero carousel, live CoinGecko market panel, load-more feed (Server Action) |
| `/news/[slug]` | Article, statically generated, JSON-LD, share buttons, prev/next |
| `/category/[slug]?page=N` | Section pages, 6 per page |
| `/search?q=` | Search over the bundled articles |
| `/about` `/authors` `/advertise` `/contact` | Static pages |
| `/editorial-policy` `/privacy` `/terms` `/disclaimer` | Legal pages |
| `/api/rss` `/api/sitemap` | Generated from the article data |
| `/api/subscribe` | Newsletter endpoint (see below) |

## Where things live

```
app/            routes (layout.tsx, page.tsx, per-route folders, api/)
components/     Header, Footer, cards, carousel, market panel, forms...
lib/data/       articles.json, categories.json, headlines.json, legal.json
lib/news.ts     list / search / related / trending helpers
app/globals.css the original compiled stylesheet (Tailwind output + theme variables + fonts)
```

Add or edit articles in `lib/data/articles.json`; pages, RSS and sitemap update automatically.

## Things to know

* **Styling** — `app/globals.css` is the original compiled Tailwind CSS, reused as-is so the
  look is exactly the same. Components use the same utility class names. If a class you add
  is not already in that file it will not exist; to add new styles either append plain CSS
  there, or install Tailwind and rebuild the theme (colours are the CSS variables at the top).
* **Fonts** — Inter, Instrument Serif and JetBrains Mono load from Google Fonts via the
  `@import` at the top of `globals.css`, as in the original.
* **Newsletter** — the original called a Base44 server function that was not in the export.
  `/api/subscribe` validates the email and returns success, but does not store it yet. Add your
  provider (Resend, Mailchimp, ConvertKit, a database…) where the `TODO` is.
* **Article content** is the template's sample content; the contact inboxes are placeholders.
