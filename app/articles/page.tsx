
import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import NewsCard, {
  ArticleMeta,
  CategoryLabel,
} from "@/components/NewsCard";
import SectionHeading from "@/components/SectionHeading";
import TrendingList from "@/components/TrendingList";
import { SITE_URL } from "@/lib/site";
import type { Article } from "@/lib/types";

const API_URL = "https://www.crytponews.fun";
const PAGE_SIZE = 6;
const ARTICLES_URL = `${SITE_URL}/articles`;

type SearchParams = Promise<{
  page?: string;
}>;

type ArticleResponse = {
  total: number;
  page: number;
  page_size: number;
  items: any[];
};

function getValidPage(value?: string): number {
  const page = Number(value);

  if (!Number.isSafeInteger(page) || page < 1) {
    return 1;
  }

  return page;
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: SearchParams;
}): Promise<Metadata> {
  const { page: pageParam } = await searchParams;
  const page = getValidPage(pageParam);

  const title =
    page === 1
      ? "Crypto Articles & Market Analysis "
      : `Crypto Articles – Page ${page} `;

  const description =
    "Explore crypto articles, Bitcoin and Ethereum analysis, cryptocurrency market insights and blockchain updates. Read the latest articles on CryptoNestNews.";

  const canonical =
    page === 1
      ? ARTICLES_URL
      : `${ARTICLES_URL}?page=${page}`;

  return {
    title,
    description,
    alternates: {
      canonical,
    },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: "CryptoNestNews",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

function normalizeImageUrl(image?: string): string {
  if (
    typeof image !== "string" ||
    !image.trim()
  ) {
    return "/images/default.jpeg";
  }

  try {
    const url = new URL(image);

    if (url.protocol !== "https:") {
      return "/images/default.jpeg";
    }

    return image;
  } catch {
    return "/images/default.jpeg";
  }
}

function normalizeArticle(item: any): Article {
  const content =
    item.full_text || item.description || "";

  return {
    ...item,
    category: item.category || "markets",
    excerpt: item.description || "",
    content,
    image: normalizeImageUrl(item.image),
    image_alt: item.title
      ? `${item.title} - CryptoNestNews`
      : "Cryptocurrency article",
    author: item.author || item.source || "Editorial Desk",
    reading_minutes: Math.max(
      1,
      Math.ceil(
        content.split(/\s+/).filter(Boolean).length / 200
      )
    ),
  } as Article;
}

async function getArticles(
  page: number,
  pageSize: number
): Promise<ArticleResponse> {
  try {
    const res = await fetch(
      `${API_URL}/articles?page=${page}&page_size=${pageSize}`,
      {
        next: {
          revalidate: 60,
        },
      }
    );

    if (!res.ok) {
      console.error("Articles API error:", res.status);

      return {
        total: 0,
        page,
        page_size: pageSize,
        items: [],
      };
    }

    const data: ArticleResponse = await res.json();

    return {
      total: Number(data.total) || 0,
      page: Number(data.page) || page,
      page_size: Number(data.page_size) || pageSize,
      items: Array.isArray(data.items)
        ? data.items.map(normalizeArticle)
        : [],
    };
  } catch (error) {
    console.error("Failed to fetch articles:", error);

    return {
      total: 0,
      page,
      page_size: pageSize,
      items: [],
    };
  }
}

async function getLatestArticles(): Promise<Article[]> {
  const result = await getArticles(1, 20);
  return result.items.slice(0, 5);
}

function LeadStory({
  article,
}: {
  article: Article;
}) {
  const articleUrl = `/articles/${article.slug}`;

  return (
    <article className="group">
      <Link
        href={articleUrl}
        className="block overflow-hidden rounded-[4px] bg-secondary"
        aria-label={`Read ${article.title}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={article.image}
          alt={article.image_alt || article.title}
          className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
          loading="eager"
          fetchPriority="high"
        />
      </Link>

      <div className="mt-5">
        <CategoryLabel category={article.category || "markets"} />

        <h2 className="mt-3 font-display text-[34px] leading-[1.06] text-foreground sm:text-[44px]">
          <Link
            href={articleUrl}
            className="transition-colors hover:text-primary"
          >
            {article.title}
          </Link>
        </h2>

        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {article.excerpt}
        </p>

        <div className="mt-5">
          <ArticleMeta article={article} />
        </div>
      </div>
    </article>
  );
}

export default async function ArticlesPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { page: pageParam } = await searchParams;
  const page = getValidPage(pageParam);

  const [result, latestArticles] = await Promise.all([
    getArticles(page, PAGE_SIZE),
    getLatestArticles(),
  ]);

  const lead = result.items[0];
  const rest = result.items.slice(1);

  const pages = Math.max(
    1,
    Math.ceil(
      result.total / Math.max(1, result.page_size)
    )
  );

  const visiblePages = Array.from(
    new Set(
      [
        1,
        page - 2,
        page - 1,
        page,
        page + 1,
        page + 2,
        pages,
      ].filter((n) => n >= 1 && n <= pages)
    )
  ).sort((a, b) => a - b);

  // Collection structured data for the visible archive.
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Crypto Articles & Market Analysis",
    description:
      "Explore cryptocurrency articles, Bitcoin and Ethereum analysis, market insights and blockchain updates.",
    url: `${ARTICLES_URL}${page > 1 ? `?page=${page}` : ""}`,
    isPartOf: {
      "@type": "WebSite",
      name: "CryptoNestNews",
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: result.total,
      itemListElement: result.items.map((article, index) => ({
        "@type": "ListItem",
        position: (page - 1) * PAGE_SIZE + index + 1,
        url: `${ARTICLES_URL}/${article.slug}`,
        name: article.title,
      })),
    },
  };

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(structuredData).replace(
            /</g,
            "\\u003c"
          ),
        }}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Articles" },
        ]}
      />

      {/* SEO introduction */}
      <header className="mt-6 border-b border-border pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
          Crypto Editorial & Research
        </p>

        <h1 className="mt-2 font-display text-4xl leading-tight text-foreground sm:text-5xl">
          Crypto Articles &amp; Market Analysis
        </h1>

        <p className="mt-3 max-w-3xl text-base leading-relaxed text-muted-foreground">
          Explore the latest crypto articles, cryptocurrency
          market analysis, Bitcoin and Ethereum insights,
          blockchain developments and digital asset trends.
          Discover informative coverage of the cryptocurrency
          market and the developments shaping the crypto industry.
        </p>
      </header>

      {/* Featured article */}
      {lead && (
        <section
          className="mt-8"
          aria-label="Featured crypto article"
        >
          <LeadStory article={lead} />
        </section>
      )}

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_320px]">
        <section aria-label="Latest cryptocurrency articles">
          <SectionHeading
            title="Latest Crypto Articles"
            hint={`${result.total} ${
              result.total === 1 ? "article" : "articles"
            } published`}
          />

          <div className="mt-7 space-y-6">
            {rest.map((article) => (
              <NewsCard
                key={article.slug}
                article={article}
              />
            ))}
          </div>

          {!result.items.length && (
            <p className="mt-8 text-sm text-muted-foreground">
              No articles are currently available. Please
              check back soon for the latest cryptocurrency
              articles and market insights.
            </p>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <nav
              aria-label="Crypto articles pagination"
              className="mt-10 flex flex-wrap items-center gap-2"
            >
              {page > 1 && (
                <Link
                  href={
                    page === 2
                      ? "/articles"
                      : `/articles?page=${page - 1}`
                  }
                  rel="prev"
                  className="grid h-10 place-items-center rounded-[3px] border border-border px-3 font-mono text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground"
                >
                  Previous
                </Link>
              )}

              {visiblePages.map((n, index) => {
                const previous = visiblePages[index - 1];
                const showDots =
                  previous !== undefined &&
                  n - previous > 1;

                return (
                  <span
                    key={n}
                    className="contents"
                  >
                    {showDots && (
                      <span
                        className="px-1 text-muted-foreground"
                        aria-hidden="true"
                      >
                        ...
                      </span>
                    )}

                    <Link
                      href={
                        n === 1
                          ? "/articles"
                          : `/articles?page=${n}`
                      }
                      aria-label={`Page ${n}`}
                      aria-current={
                        n === page ? "page" : undefined
                      }
                      className={`grid h-10 w-10 place-items-center rounded-[3px] border font-mono text-xs transition-colors ${
                        n === page
                          ? "border-primary bg-primary/15 text-primary"
                          : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                      }`}
                    >
                      {n}
                    </Link>
                  </span>
                );
              })}

              {page < pages && (
                <Link
                  href={`/articles?page=${page + 1}`}
                  rel="next"
                  className="grid h-10 place-items-center rounded-[3px] border border-border px-3 font-mono text-xs text-muted-foreground hover:border-primary/50 hover:text-foreground"
                >
                  Next
                </Link>
              )}
            </nav>
          )}
        </section>

        {/* Sidebar */}
        <aside className="space-y-8">
          <AdSlot
            height="h-64"
            label="Advertisement"
          />

          <section aria-label="Latest crypto articles">
            <SectionHeading title="Latest" />
            <TrendingList articles={latestArticles} />
          </section>

          <AdSlot
            height="h-64"
            label="Advertisement"
          />
        </aside>
      </div>
    </main>
  );
}
