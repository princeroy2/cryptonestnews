
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import HeroCarousel from "@/components/HeroCarousel";
import LiveMarket from "@/components/LiveMarket";
import LatestFeed from "@/components/LatestFeed";
import NewsCard from "@/components/NewsCard";
import NewsletterForm from "@/components/NewsletterForm";
import AdSlot from "@/components/AdSlot";
import SectionHeading from "@/components/SectionHeading";
import TrendingList from "@/components/TrendingList";

const SITE_URL = "https://cryptonestnews.com";
const NEWS_API = "https://www.crytponews.fun";

export const metadata: Metadata = {
  title: "Crypto News & Bitcoin, Ethereum Updates ",

  description:
    "Follow the latest cryptocurrency news, Bitcoin and Ethereum updates, crypto market developments, DeFi news and blockchain industry coverage.",

  alternates: {
    canonical: SITE_URL + "/",
  },

  openGraph: {
    title: "Crypto News & Bitcoin, Ethereum Updates ",
    description:
      "Follow cryptocurrency news, Bitcoin and Ethereum developments, crypto market analysis, DeFi and blockchain industry updates.",
    url: SITE_URL + "/",
    siteName: "CryptoNestNews",
    type: "website",
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
    title: "Crypto News & Bitcoin, Ethereum Updates ",
    description:
      "Latest cryptocurrency news, Bitcoin and Ethereum updates, DeFi and blockchain coverage.",
  },
};

interface ApiNews {
  id: number;
  slug: string;
  category: string;
  title: string;
  source?: string;
  author?: string;
  description?: string;
  full_text?: string;
  published_at: string;
  source_url?: string;
  url?: string;
  image?: string;
}

interface ApiResponse {
  total: number;
  page: number;
  page_size: number;
  items: ApiNews[];
}

function normalizeImageUrl(image?: string): string {
  if (!image || !image.startsWith("https://")) {
    return "/images/default.jpeg";
  }

  return image;
}

function normalizeArticle(item: ApiNews) {
  const content = item.full_text || item.description || "";

  const readingMinutes = Math.max(
    1,
    Math.ceil(
      content.split(/\s+/).filter(Boolean).length / 200
    )
  );

  return {
    slug: item.slug,
    title: item.title,
    excerpt: item.description || "",
    content,
    category: item.category || "markets",
    author: item.author || item.source || "Editorial Desk",
    published_at: item.published_at,
    image: normalizeImageUrl(item.image),
    image_alt: item.title || "Cryptocurrency news article",
    reading_minutes: readingMinutes,
    author_role: "Editorial Desk",
    tags: [item.category, item.source].filter(
      (value): value is string => Boolean(value)
    ),
    sources: [item.source_url || item.url].filter(
      (value): value is string => Boolean(value)
    ),
    featured: false,
    trending_rank: 0,
    kind: "news",
  };
}

async function getHomeNews() {
  try {
    const response = await fetch(
      `${NEWS_API}/news?page=1&page_size=20`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        next: {
          revalidate: 60,
        },
      }
    );

    if (!response.ok) {
      throw new Error(
        `News API Error: ${response.status}`
      );
    }

    const data: ApiResponse = await response.json();

    const items = Array.isArray(data.items)
      ? data.items
          .filter(
            (item) =>
              item.slug &&
              item.title &&
              item.published_at
          )
          .map(normalizeArticle)
      : [];

    const latest = {
      items,
      hasMore:
        data.total > data.page * data.page_size,
    };

    // Keep the API publication order.
    // No random sorting on server requests.
    const featured = items.slice(0, 3);

    // These are latest updates, not verified popularity rankings.
    const trending = items.slice(0, 5);

    const analysis = items
      .filter((item) =>
        ["markets", "market", "analysis"].includes(
          String(item.category).toLowerCase()
        )
      )
      .slice(0, 3);

    const learn = items
      .filter((item) =>
        ["learn", "education", "guides", "basics"].includes(
          String(item.category).toLowerCase()
        )
      )
      .slice(0, 3);

    return {
      featured,
      latest,
      trending,
      analysis,
      learn,
    };
  } catch (error) {
    console.error("Homepage News API Error:", error);

    return {
      featured: [],
      latest: {
        items: [],
        hasMore: false,
      },
      trending: [],
      analysis: [],
      learn: [],
    };
  }
}

export default async function HomePage() {
  const {
    featured,
    latest,
    trending,
    analysis,
    learn,
  } = await getHomeNews();

  // Consistent hero slides from latest API articles.
  const slides = featured.slice(0, 5);

  return (
    <div>
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6">
        <div className="border-b border-border/60 py-2.5">
          <h1 className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Latest Crypto News: Bitcoin, Ethereum & Market Updates
          </h1>
        </div>
      </div>

      <HeroCarousel slides={slides} />

      <LiveMarket />

      <section
        id="latest"
        className="mx-auto max-w-[1180px] scroll-mt-32 px-4 py-14 sm:px-6"
      >
        <div className="grid gap-12 lg:grid-cols-[1fr_340px]">
          <div>
            <SectionHeading
              title="Latest cryptocurrency news"
              hint="The latest Bitcoin, Ethereum and digital asset developments, ordered by publication time."
            />

            <LatestFeed
              initial={latest.items}
              initialHasMore={latest.hasMore}
            />
          </div>

          <aside className="space-y-9">
            <AdSlot
              height="h-64"
              label="Advertisement"
            />

            <div>
              <SectionHeading title="Latest updates" />
              <TrendingList articles={trending} />
            </div>

            <div className="rounded-[4px] border border-border bg-card p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                The briefing
              </p>

              <h2 className="mt-2 font-display text-xl leading-snug text-foreground">
                One email, the market explained.
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                A short weekday briefing on what moved,
                why it moved and what to watch next.
              </p>

              <NewsletterForm />
            </div>

            <div className="rounded-[4px] border border-border bg-card p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                New to crypto
              </p>

              <h2 className="mt-2 text-sm font-semibold text-foreground">
                Understand cryptocurrency markets
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Explore cryptocurrency market analysis
                and beginner-friendly explanations of
                Bitcoin, Ethereum and digital assets.
              </p>

              <Link
                href="/category/markets"
                className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground transition-colors hover:text-primary"
              >
                Read the analysis
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <AdSlot
              height="h-64"
              label="Advertisement"
            />
          </aside>
        </div>
      </section>

      <section className="border-t border-border bg-card/30">
        <div className="mx-auto max-w-[1180px] px-4 py-14 sm:px-6">
          <SectionHeading
            title="Crypto market analysis"
            hint="Explore market structure, digital asset trends, positioning and sentiment."
            action={
              <Link
                href="/category/markets"
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-primary"
              >
                All analysis
              </Link>
            }
          />

          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {analysis.map((article) => (
              <NewsCard
                key={article.slug}
                article={article}
                variant="tile"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-border">
        <div className="mx-auto max-w-[1180px] px-4 py-14 sm:px-6">
          <SectionHeading
            title="Cryptocurrency basics and guides"
            hint="Plain-language explainers about Bitcoin, Ethereum, blockchain and digital assets."
            action={
              <Link
                href="/category/learn"
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-primary"
              >
                All guides
              </Link>
            }
          />

          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {learn.map((article) => (
              <NewsCard
                key={article.slug}
                article={article}
                variant="tile"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="border-b border-border bg-primary/10">
        <div className="mx-auto grid max-w-[1180px] items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_420px]">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
              The CryptoNestNews briefing
            </p>

            <h2 className="mt-3 font-display text-3xl leading-tight text-foreground sm:text-4xl">
              One email. What moved, why it moved, what to watch next.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              A short weekday briefing for readers
              who want cryptocurrency markets explained
              without the jargon. No hype, no price targets.
            </p>
          </div>

          <NewsletterForm variant="band" />
        </div>
      </section>
    </div>
  );
}
