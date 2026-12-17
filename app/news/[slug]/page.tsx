
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

import Breadcrumbs from "@/components/Breadcrumbs";
import AdSlot from "@/components/AdSlot";
import NewsCard, { CategoryLabel } from "@/components/NewsCard";
import NewsletterForm from "@/components/NewsletterForm";
import TrendingList from "@/components/TrendingList";
import ShareButtons from "@/components/ShareButtons";
import ArticleBody, {
  TableOfContents,
  parseContent,
} from "@/components/ArticleBody";

import { getHeadlines, getNewsBySlug } from "@/lib/news";
import { formatDateLong } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import type { Article } from "@/lib/types";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

const SITE_NAME = "CryptoNestNews";
const SITE_ORIGIN = SITE_URL.replace(/\/+$/, "");

interface ApiNews {
  id: number;
  site: string;
  external_id: string;
  url: string;
  slug: string;
  category: string;
  title: string;
  source: string;
  author: string | null;
  description: string;
  full_text: string;
  published_at: string;
  modified_at: string | null;
  source_url: string;
  image: string | null;
  created_at: string;
}

function cleanText(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function createMetaDescription(value: string): string {
  const cleaned = cleanText(value);

  if (cleaned.length <= 160) {
    return cleaned;
  }

  const shortened = cleaned.slice(0, 157);
  const lastSpace = shortened.lastIndexOf(" ");

  return `${shortened.slice(0, lastSpace > 100 ? lastSpace : 157).trim()}...`;
}

function normalizeImageUrl(image?: string | null): string {
  if (!image) {
    return `${SITE_ORIGIN}/images/default.jpeg`;
  }

  try {
    const parsed = new URL(image);

    if (parsed.protocol === "https:") {
      return parsed.toString();
    }
  } catch {
    // Invalid image URL: use the default image.
  }

  return `${SITE_ORIGIN}/images/default.jpeg`;
}

function absoluteUrl(path: string): string {
  return new URL(path, `${SITE_ORIGIN}/`).toString();
}

function safeJsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function normalizeArticle(news: ApiNews): Article {
  return {
    slug: news.slug,
    title: news.title,
    excerpt: news.description || "",
    content: news.full_text || "",
    category: news.category || "markets",
    author: news.author || news.source || "CryptoNestNews Editorial Desk",
    author_role: "News Source",
    published_at: news.published_at,
    image: normalizeImageUrl(news.image),
    image_alt: news.title,
    reading_minutes: Math.max(
      1,
      Math.ceil((news.full_text || "").split(/\s+/).filter(Boolean).length / 200)
    ),
    tags: [news.category, news.source].filter(Boolean),
    sources: [news.source_url || news.url].filter(Boolean),
    featured: false,
    trending_rank: undefined,
    kind: "news",
  } as Article;
}

function categoryName(category: string): string {
  return category
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

// SEO Metadata
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const article = (await getNewsBySlug(slug)) as ApiNews | null;

  if (!article) {
    return {
      title: "Story Not Found ",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const canonicalUrl = absoluteUrl(`/news/${article.slug}`);

  const title = `${cleanText(article.title)} | ${SITE_NAME}`;

  const description = createMetaDescription(
    article.description || article.title
  );

  const image = normalizeImageUrl(article.image);

  return {
    title,
    description,

    alternates: {
      canonical: canonicalUrl,
    },

    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },

    openGraph: {
      title,
      description,
      type: "article",
      url: canonicalUrl,
      siteName: SITE_NAME,
      publishedTime: article.published_at,
      ...(article.modified_at
        ? { modifiedTime: article.modified_at }
        : {}),
      section: categoryName(article.category),
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: cleanText(article.title),
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [
        {
          url: image,
          alt: cleanText(article.title),
        },
      ],
    },
  };
}

// Sidebar
function Sidebar({ trending }: { trending: Article[] }) {
  return (
    <aside className="space-y-8">
      <AdSlot height="h-64" label="Advertisement" />

      <div>
        <h2 className="border-b border-border pb-3 font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
          Trending now
        </h2>
        <TrendingList articles={trending} />
      </div>

      <div className="rounded-[4px] border border-border bg-card p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
          The briefing
        </p>

        <h2 className="mt-2 font-display text-xl leading-snug text-foreground">
          The market, explained weekly.
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          One short email on what moved and why. Unsubscribe whenever you want.
        </p>

        <NewsletterForm />
      </div>

      <div className="rounded-[4px] border border-border bg-card p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Keep reading
        </p>

        <Link
          href="/category/markets"
          className="mt-2 block font-display text-lg leading-snug text-foreground transition-colors hover:text-primary"
        >
          Market analysis, in plain language
        </Link>
      </div>

      <AdSlot height="h-64" label="Advertisement" />
    </aside>
  );
}

// Related news
function Related({ items }: { items: Article[] }) {
  if (!items.length) return null;

  return (
    <section
      aria-label="Related articles"
      className="border-t border-border pt-10"
    >
      <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
        Related coverage
      </h2>

      <div className="mt-7 grid gap-8 md:grid-cols-3">
        {items.map((article) => (
          <NewsCard
            key={article.slug}
            article={article}
            variant="tile"
          />
        ))}
      </div>

      <div className="mt-8">
        <Link
          href={`/category/${items[0].category}`}
          className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-primary"
        >
          More in this section
        </Link>
      </div>
    </section>
  );
}

// Previous and next navigation
function AdjacentNav({
  previous,
  next,
}: {
  previous: Article | null;
  next: Article | null;
}) {
  if (!previous && !next) return null;

  return (
    <nav
      aria-label="Article navigation"
      className="grid gap-4 border-t border-border pt-8 sm:grid-cols-2"
    >
      {previous ? (
        <Link
          href={`/news/${previous.slug}`}
          className="group rounded-[4px] border border-border p-5 transition-colors hover:border-primary/50"
        >
          <span className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            <ArrowLeft className="h-3 w-3" />
            Previous
          </span>

          <span className="mt-2 block font-display text-lg leading-snug text-foreground transition-colors group-hover:text-primary">
            {previous.title}
          </span>
        </Link>
      ) : (
        <span />
      )}

      {next && (
        <Link
          href={`/news/${next.slug}`}
          className="group rounded-[4px] border border-border p-5 text-right transition-colors hover:border-primary/50"
        >
          <span className="flex items-center justify-end gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Next
            <ArrowRight className="h-3 w-3" />
          </span>

          <span className="mt-2 block font-display text-lg leading-snug text-foreground transition-colors group-hover:text-primary">
            {next.title}
          </span>
        </Link>
      )}
    </nav>
  );
}

// Main Article Page
export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const newsData = (await getNewsBySlug(slug)) as ApiNews | null;

  if (!newsData) {
    notFound();
  }

  const article = normalizeArticle(newsData);

  const headlines = await getHeadlines(1, 20);

  const latestArticles: Article[] = headlines.map((item) =>
    normalizeArticle({
      id: 0,
      site: "",
      external_id: "",
      url: "",
      slug: item.slug,
      category: "markets",
      title: item.title,
      source: item.source || "",
      author: null,
      description: "",
      full_text: "",
      published_at: item.published_at,
      modified_at: null,
      source_url: "",
      image: item.image || null,
      created_at: item.published_at,
    })
  );

  const otherArticles = latestArticles.filter(
    (item) => item.slug !== article.slug
  );

  const trending = otherArticles.slice(0, 5);
  const related = otherArticles.slice(5, 8);

  const adjacent = {
    previous: otherArticles[0] || null,
    next: otherArticles[1] || null,
  };

  const blocks = parseContent(article.content || "");

  const canonicalUrl = absoluteUrl(`/news/${article.slug}`);
  const imageUrl = normalizeImageUrl(newsData.image);

  const articleDescription = createMetaDescription(
    article.excerpt || article.title
  );

  const wordCount = (article.content || "")
    .split(/\s+/)
    .filter(Boolean).length;

  // NewsArticle structured data
  const articleLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${canonicalUrl}#newsarticle`,
    url: canonicalUrl,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": canonicalUrl,
    },
    headline: cleanText(article.title),
    description: articleDescription,
    image: [imageUrl],
    datePublished: newsData.published_at,
    ...(newsData.modified_at
      ? { dateModified: newsData.modified_at }
      : {}),
    articleSection: categoryName(article.category),
    inLanguage: "en",
    wordCount,
    keywords: article.tags,
    author: {
      "@type": newsData.author ? "Person" : "Organization",
      name: newsData.author || SITE_NAME,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_ORIGIN}/#organization`,
      name: SITE_NAME,
      url: SITE_ORIGIN,
      logo: {
        "@type": "ImageObject",
        url: absoluteUrl("/logo.png"),
      },
    },
    isAccessibleForFree: true,
  };

  // Breadcrumb structured data
  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_ORIGIN,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryName(article.category),
        item: absoluteUrl(`/category/${article.category}`),
      },
      {
        "@type": "ListItem",
        position: 3,
        name: cleanText(article.title),
        item: canonicalUrl,
      },
    ],
  };

  return (
    <article className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(articleLd),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: safeJsonLd(breadcrumbLd),
        }}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          {
            label: categoryName(article.category),
            href: `/category/${article.category}`,
          },
          { label: article.title },
        ]}
      />

      <div className="mt-8 grid gap-12 lg:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <CategoryLabel category={article.category} />

          <h1 className="mt-3 font-display text-[32px] leading-[1.1] text-foreground sm:text-[44px]">
            {article.title}
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            {article.excerpt}
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full border border-border bg-secondary font-mono text-[11px] text-foreground">
                CN
              </span>

              <div>
                <p className="text-sm font-medium text-foreground">
                  {article.author}
                </p>

                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
                  {formatDateLong(article.published_at)} ·{" "}
                  {article.reading_minutes} min read
                </p>
              </div>
            </div>

            <ShareButtons article={article} />
          </div>

          <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground/80">
            Live news report
          </p>

          <figure className="mt-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.image}
              alt={article.image_alt}
              className="aspect-[16/9] w-full rounded-[4px] bg-secondary object-cover"
              width="1200"
              height="675"
              fetchPriority="high"
            />

            <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {article.image_alt}
            </figcaption>
          </figure>

          <div className="mt-8">
            <AdSlot height="h-24" label="Advertisement" />
          </div>

          <div className="mt-8">
            <TableOfContents blocks={blocks} />
          </div>

          <div className="mt-6 rounded-[4px] border border-primary/25 bg-primary/5 p-5">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              In plain language
            </p>

            <p className="mt-2 text-[15px] leading-relaxed text-foreground/85">
              {article.excerpt}
            </p>
          </div>

          <div className="mt-2">
            <ArticleBody blocks={blocks} />
          </div>

          <div className="mt-10 flex flex-wrap gap-2">
            {article.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
          </div>

          <div className="mt-8 rounded-[4px] border border-border bg-card/50 p-5">
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Sources and references
            </h2>

            <ul className="mt-3 space-y-2">
              {article.sources.map((source) => (
                <li key={source} className="text-sm text-muted-foreground">
                  <a
                    href={source}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="transition-colors hover:text-primary"
                  >
                    {source}
                  </a>
                </li>
              ))}
            </ul>

            <p className="mt-3 text-xs leading-relaxed text-muted-foreground/80">
              CryptoNestNews publishes editorial and market commentary,
              not investment advice.
            </p>
          </div>

          <div className="mt-8">
            <ShareButtons article={article} />
          </div>

          <div className="mt-10">
            <AdjacentNav
              previous={adjacent.previous}
              next={adjacent.next}
            />
          </div>

          <div className="mt-10 rounded-[4px] border border-border bg-card p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              The briefing
            </p>

            <h2 className="mt-2 font-display text-2xl leading-snug text-foreground">
              The next story, explained in one email.
            </h2>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              A short weekday briefing on what moved and why it matters.
            </p>

            <NewsletterForm />
          </div>

          <div className="mt-12">
            <Related items={related} />
          </div>
        </div>

        <Sidebar trending={trending} />
      </div>
    </article>
  );
}
