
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

import {
  getArticleBySlug,
  getarticles,
  getHeadlines,
} from "@/lib/news";

import { formatDateLong } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import type { Article } from "@/lib/types";

export const dynamic = "force-dynamic";
export const dynamicParams = true;

interface ApiNews {
  id?: number;
  slug: string;
  title: string;
  category?: string | null;
  source?: string | null;
  author?: string | null;
  description?: string | null;
  full_text?: string | null;
  content_json?: unknown;
  published_at?: string | null;
  modified_at?: string | null;
  updated_at?: string | null;
  source_url?: string | null;
  url?: string | null;
  image?: string | null;
  featured_image?: string | null;
  meta_title?: string | null;
  meta_description?: string | null;
  tags?: unknown;
  sources_json?: unknown;
  created_at?: string | null;
  status?: string;
}

const DEFAULT_IMAGE = `${SITE_URL}/images/default.jpeg`;
const ARTICLE_PATH = "/articles";

function parseJsonValue(value: unknown): any {
  if (typeof value !== "string") return value;

  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function normalizeImageUrl(image?: string | null): string {
  if (!image || typeof image !== "string") {
    return DEFAULT_IMAGE;
  }

  try {
    const url = new URL(image);

    if (["https:", "http:"].includes(url.protocol)) {
      return url.toString();
    }

    return DEFAULT_IMAGE;
  } catch {
    if (image.startsWith("/")) {
      return `${SITE_URL}${image}`;
    }

    return DEFAULT_IMAGE;
  }
}

function normalizeStringArray(value: unknown): string[] {
  const parsed = parseJsonValue(value);

  if (Array.isArray(parsed)) {
    return parsed
      .map((item) => {
        if (typeof item === "string") {
          return item.trim();
        }

        if (item && typeof item === "object") {
          const obj = item as Record<string, unknown>;
          const result =
            obj.name || obj.title || obj.url || obj.value;

          return typeof result === "string"
            ? result.trim()
            : "";
        }

        return "";
      })
      .filter(Boolean);
  }

  if (typeof parsed === "string" && parsed.trim()) {
    return parsed
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  return [];
}

function getArticleContent(news: ApiNews): string {
  if (news.full_text?.trim()) {
    return news.full_text.trim();
  }

  const contentData = parseJsonValue(news.content_json);

  if (
    contentData &&
    typeof contentData === "object" &&
    typeof contentData.content === "string"
  ) {
    return contentData.content.trim();
  }

  if (typeof contentData === "string") {
    return contentData.trim();
  }

  return news.description?.trim() || "";
}

function normalizeArticle(news: ApiNews): Article {
  const content = getArticleContent(news);

  const tags = normalizeStringArray(news.tags);
  const jsonSources = normalizeStringArray(news.sources_json);

  const image = normalizeImageUrl(
    news.image || news.featured_image
  );

  const finalTags = [
    ...new Set([
      ...tags,
      ...(news.category ? [news.category] : []),
    ]),
  ];

  const finalSources = [
    ...new Set([
      ...jsonSources,
      ...(news.source_url ? [news.source_url] : []),
      ...(news.url ? [news.url] : []),
    ]),
  ];

  return {
    slug: news.slug,
    title: news.title,
    excerpt: news.description || "",
    content,
    category: news.category || "markets",
    author: news.author || news.source || "Editorial Desk",
    author_role: news.author ? "Author" : "Editorial Desk",
    published_at:
      news.published_at ||
      news.created_at ||
      new Date().toISOString(),
    image,
    image_alt: news.title || "Cryptocurrency news",
    reading_minutes: Math.max(
      1,
      Math.ceil(
        content.split(/\s+/).filter(Boolean).length / 200
      )
    ),
    tags: finalTags,
    sources: finalSources,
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

function safeExternalUrl(value?: string | null): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);

    if (!["https:", "http:"].includes(url.protocol)) {
      return null;
    }

    return url.toString();
  } catch {
    return null;
  }
}

function cleanText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function truncateText(value: string, maxLength: number): string {
  const text = cleanText(value);

  if (text.length <= maxLength) return text;

  const shortened = text.slice(0, maxLength - 1);
  const lastSpace = shortened.lastIndexOf(" ");

  return `${shortened.slice(
    0,
    lastSpace > maxLength * 0.65
      ? lastSpace
      : shortened.length
  ).trimEnd()}…`;
}

function getSeoTitle(title: string): string {
  const brand = " ";
  const maxHeadlineLength = 60 - brand.length;
  const cleanTitle = cleanText(title);

  if (cleanTitle.length > maxHeadlineLength) {
    return `${truncateText(cleanTitle, maxHeadlineLength)}${brand}`;
  }

  return `${cleanTitle}${brand}`;
}

function getSeoDescription(
  description: string,
  title: string
): string {
  const content = cleanText(description || title);
  return truncateText(content, 155);
}

function absoluteImageUrl(image: string): string {
  return image.startsWith("http")
    ? image
    : `${SITE_URL}${image.startsWith("/") ? "" : "/"}${image}`;
}

// SEO metadata
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const article = (await getArticleBySlug(slug)) as ApiNews | null;

  if (!article || article.status === "draft") {
    return {
      title: "Article Not Found",
      robots: {
        index: false,
        follow: true,
      },
    };
  }

  const url = `${SITE_URL}${ARTICLE_PATH}/${article.slug}`;

  const title = getSeoTitle(
    article.meta_title?.trim() || article.title
  );

  const description = getSeoDescription(
    article.meta_description || article.description || "",
    article.title
  );

  const image = normalizeImageUrl(
    article.image || article.featured_image
  );

  return {
    title,
    description,

    alternates: {
      canonical: url,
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
      url,
      siteName: "CryptoNestNews",
      type: "article",
      publishedTime: article.published_at || undefined,
      ...(article.modified_at || article.updated_at
        ? {
            modifiedTime:
              article.modified_at || article.updated_at,
          }
        : {}),
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: article.title,
        },
      ],
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

// Sidebar
function Sidebar({
  trending,
}: {
  trending: Article[];
}) {
  return (
    <aside className="space-y-8">
      <AdSlot height="h-64" label="Advertisement" />

      <section aria-label="Trending cryptocurrency articles">
        <h2 className="border-b border-border pb-3 font-heading text-xs font-semibold uppercase tracking-[0.16em] text-foreground">
          Trending now
        </h2>

        <TrendingList articles={trending} />
      </section>

      <section className="rounded-[4px] border border-border bg-card p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
          The briefing
        </p>

        <h2 className="mt-2 font-display text-xl leading-snug text-foreground">
          The market, explained weekly.
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          One short email on what moved and why.
          Unsubscribe whenever you want.
        </p>

        <NewsletterForm />
      </section>

      <section className="rounded-[4px] border border-border bg-card p-5">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Keep reading
        </p>

        <Link
          href="/category/markets"
          className="mt-2 block font-display text-lg leading-snug text-foreground transition-colors hover:text-primary"
        >
          Cryptocurrency market analysis
        </Link>
      </section>

      <AdSlot height="h-64" label="Advertisement" />
    </aside>
  );
}

// Related articles
function Related({
  items,
  category,
}: {
  items: Article[];
  category: string;
}) {
  if (!items.length) return null;

  return (
    <section
      aria-label="Related cryptocurrency articles"
      className="border-t border-border pt-10"
    >
      <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
        More in {categoryName(category)}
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
          href={`/category/${category}`}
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
          href={`/articles/${previous.slug}`}
          rel="prev"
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
          href={`/articles/${next.slug}`}
          rel="next"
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

// Main article page
export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const newsData = (await getArticleBySlug(slug)) as ApiNews | null;

  if (!newsData || newsData.status === "draft") {
    notFound();
  }

  const article = normalizeArticle(newsData);

  const [headlines, headlineNews] = await Promise.all([
    getarticles(1, 20),
    getHeadlines(1, 20),
  ]);

  const latestArticles: Article[] = (
    headlines || []
  ).map((item) => normalizeArticle(item as ApiNews));

  const latestNews: Article[] = (
    headlineNews || []
  ).map((item) => normalizeArticle(item as ApiNews));

  const otherArticles = latestArticles.filter(
    (item) => item.slug !== article.slug
  );

  const sameCategory = latestNews.filter(
    (item) =>
      item.slug !== article.slug &&
      item.category === article.category
  );

  const related =
    sameCategory.length > 0
      ? sameCategory.slice(0, 3)
      : latestNews
          .filter((item) => item.slug !== article.slug)
          .slice(0, 3);

  const trending = otherArticles.slice(0, 5);

  const adjacent = {
    previous: otherArticles[0] || null,
    next: otherArticles[1] || null,
  };

  const blocks = parseContent(article.content || "");

  const url = `${SITE_URL}${ARTICLE_PATH}/${article.slug}`;
  const image = absoluteImageUrl(article.image);

  const description = getSeoDescription(
    newsData.meta_description || article.excerpt,
    article.title
  );

  const validSources = (article.sources || [])
    .map((source) => safeExternalUrl(source))
    .filter((source): source is string => Boolean(source));

  const validTags = Array.isArray(article.tags)
    ? article.tags.filter(
        (tag): tag is string =>
          typeof tag === "string" && Boolean(tag.trim())
      )
    : [];

  const articleLd = {
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    "@id": `${url}#article`,

    headline: article.title,
    description,

    image: [
      {
        "@type": "ImageObject",
        url: image,
        width: 1200,
        height: 630,
      },
    ],

    datePublished: newsData.published_at,
    dateModified:
      newsData.modified_at ||
      newsData.updated_at ||
      newsData.published_at,

    articleSection: categoryName(article.category),

    ...(newsData.author
      ? {
          author: {
            "@type": "Person",
            name: newsData.author,
          },
        }
      : {
          author: {
            "@type": "Organization",
            name:
              newsData.source ||
              "CryptoNestNews Editorial Desk",
          },
        }),

    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "CryptoNestNews",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/logo.png`,
      },
    },

    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": url,
    },

    isAccessibleForFree: true,

    ...(validTags.length > 0
      ? { keywords: validTags.join(", ") }
      : {}),
  };

  const breadcrumbLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",

    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_URL}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: categoryName(article.category),
        item: `${SITE_URL}/category/${article.category}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: article.title,
        item: url,
      },
    ],
  };

  const jsonLd = (data: object) =>
    JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <article className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(articleLd),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd(breadcrumbLd),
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
            Cryptocurrency News Report
          </p>

          <figure className="mt-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={article.image}
              alt={article.image_alt || article.title}
              className="aspect-[16/9] w-full rounded-[4px] bg-secondary object-cover"
              fetchPriority="high"
            />

            <figcaption className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {article.image_alt || article.title}
            </figcaption>
          </figure>

          <div className="mt-8">
            <AdSlot height="h-24" label="Advertisement" />
          </div>

          <div className="mt-8">
            <TableOfContents blocks={blocks} />
          </div>

          <div className="mt-6">
            <ArticleBody blocks={blocks} />
          </div>

          {validTags.length > 0 && (
            <div className="mt-10 flex flex-wrap gap-2">
              {validTags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {validSources.length > 0 && (
            <section className="mt-8 rounded-[4px] border border-border bg-card/50 p-5">
              <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Sources and References
              </h2>

              <ul className="mt-3 space-y-2">
                {validSources.map((source) => (
                  <li
                    key={source}
                    className="text-sm text-muted-foreground"
                  >
                    <a
                      href={source}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="break-all transition-colors hover:text-primary"
                    >
                      {source}
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <p className="mt-4 text-xs leading-relaxed text-muted-foreground/80">
            CryptoNestNews provides news and information for
            educational purposes. Nothing on this page constitutes
            financial or investment advice.
          </p>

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
            <Related
              items={related}
              category={article.category}
            />
          </div>
        </div>

        <Sidebar trending={trending} />
      </div>
    </article>
  );
}
