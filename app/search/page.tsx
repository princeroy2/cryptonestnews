
import type { Metadata } from "next";

import AdSlot from "@/components/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import NewsCard from "@/components/NewsCard";
import SearchForm from "@/components/SearchForm";

import { searchNewsFromAPI } from "@/lib/news";

export const metadata: Metadata = {
  title: "Search Crypto News ",

  description:
    "Search CryptoNestNews for Bitcoin, Ethereum, DeFi, NFTs, blockchain technology, AI and cryptocurrency regulation news.",

  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },

  openGraph: {
    title: "Search Crypto News ",
    description:
      "Find cryptocurrency news and coverage across Bitcoin, Ethereum, DeFi and the digital asset industry.",
    siteName: "CryptoNestNews",
    type: "website",
  },

  twitter: {
    card: "summary",
    title: "Search Crypto News ",
    description:
      "Search cryptocurrency news and analysis on CryptoNestNews.",
  },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const sp = await searchParams;

  // Accept only one string query.
  // Ignore arrays and invalid query values.
  const rawQuery = typeof sp.q === "string" ? sp.q : "";

  // Normalize whitespace and limit query length.
  const q = rawQuery
    .replace(/[\u0000-\u001F\u007F]/g, " ")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 120);

  // Avoid unnecessary API requests for empty searches.
  const result = q
    ? await searchNewsFromAPI(q, 30)
    : null;

  const articles = result?.items ?? [];
  const total = result?.total ?? 0;

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Search" },
        ]}
      />

      <header className="mt-6 border-b border-border pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary">
          CryptoNestNews Search
        </p>

        <h1 className="mt-2 font-display text-4xl leading-tight text-foreground">
          Search Crypto News
        </h1>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Find news and coverage about Bitcoin, Ethereum,
          cryptocurrency markets, DeFi, blockchain technology
          and the wider digital asset industry.
        </p>

        <div className="mt-5">
          <SearchForm
            key={q}
            initialQuery={q}
          />
        </div>
      </header>

      {q ? (
        <p
          className="mt-6 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground"
          aria-live="polite"
        >
          {total} {total === 1 ? "result" : "results"} for
          {" "}“{q}”
        </p>
      ) : (
        <p className="mt-6 text-sm text-muted-foreground">
          Enter a keyword to search cryptocurrency news and articles.
        </p>
      )}

      <div className="mt-6 grid gap-12 lg:grid-cols-[1fr_320px]">
        <section
          className="space-y-6"
          aria-label="Search results"
        >
          {articles.map((article) => (
            <NewsCard
              key={article.slug}
              article={{
                ...article,
                image:
                  typeof article.image === "string" &&
                  /^https:\/\//i.test(article.image.trim())
                    ? article.image.trim()
                    : "/images/default.jpeg",
              }}
            />
          ))}

          {q && articles.length === 0 && (
            <div className="rounded-[4px] border border-border bg-card p-6">
              <h2 className="font-display text-xl text-foreground">
                No matching articles found
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                No stories match your search for “{q}”.
                Try a broader keyword such as Bitcoin,
                Ethereum, DeFi or cryptocurrency regulation.
              </p>
            </div>
          )}
        </section>

        <aside>
          <AdSlot height="h-64" label="Advertisement" />
        </aside>
      </div>
    </main>
  );
}
