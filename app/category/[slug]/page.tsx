
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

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
const REVALIDATE = 300;

export const dynamicParams = false;

type Category = {
  slug: string;
  name: string;
  ticker?: string;
  intro: string;
  metaDescription?: string;
};

type NewsResponse = {
  total: number;
  page: number;
  page_size: number;
  items: Article[];
};

const CATEGORY_SEO: Record<
  string,
  { keyword: string; title: string; description: string }
> = {
  bitcoin: {
    keyword: "Bitcoin News",
    title: "Bitcoin News & Latest BTC Updates ",
    description:
      "Read the latest Bitcoin news, BTC market updates, price developments, institutional adoption and important Bitcoin industry coverage.",
  },
  ethereum: {
    keyword: "Ethereum News",
    title: "Ethereum News & Latest ETH Updates",
    description:
      "Get the latest Ethereum news, ETH ecosystem updates, blockchain developments, staking, upgrades and decentralized application coverage.",
  },
  markets: {
    keyword: "Crypto Market News",
    title: "Crypto Market News & Analysis",
    description:
      "Follow crypto market news, Bitcoin and Ethereum market movements, digital asset trends, trading developments and cryptocurrency analysis.",
  },
  defi: {
    keyword: "DeFi News",
    title: "DeFi News & Decentralized Finance Updates",
    description:
      "Explore the latest DeFi news, decentralized finance protocols, lending, liquidity, yield markets and blockchain financial developments.",
  },
  altcoins: {
    keyword: "Altcoin News",
    title: "Altcoin News & Cryptocurrency Updates",
    description:
      "Discover the latest altcoin news, cryptocurrency project updates, token developments, market trends and alternative digital assets.",
  },
  regulation: {
    keyword: "Crypto Regulation News",
    title: "Crypto Regulation News & Policy Updates",
    description:
      "Follow cryptocurrency regulation news, government policies, SEC developments, digital asset legislation and global crypto compliance updates.",
  },
  nft: {
    keyword: "NFT News",
    title: "NFT News & Digital Collectibles Updates",
    description:
      "Read the latest NFT news, digital collectibles, NFT marketplaces, blockchain gaming and Web3 creator economy developments.",
  },
  ai: {
    keyword: "AI Crypto News",
    title: "AI Crypto News & Blockchain Developments",
    description:
      "Explore AI crypto news, artificial intelligence projects, blockchain innovation, autonomous agents and developments across Web3.",
  },
};

function cleanText(value?: string): string {
  return (value || "").replace(/\s+/g, " ").trim();
}

function getCategorySEO(cat: Category) {
  const seo = CATEGORY_SEO[cat.slug];

  const keyword = seo?.keyword || `${cat.name} News`;

  const title =
    seo?.title || `${keyword} & Updates `;

  const description =
    cleanText(cat.metaDescription) ||
    seo?.description ||
    `Read the latest ${keyword.toLowerCase()}, industry developments, market updates and important cryptocurrency stories from CryptoNestNews.`;

  return {
    keyword,
    title,
    description: description.slice(0, 160),
  };
}

function normalizeImageUrl(image?: string): string {
  if (!image || !image.startsWith("https://")) {
    return "/images/default.jpeg";
  }

  return image;
}

async function getCategories(): Promise<Category[]> {
  const res = await fetch(`${API_URL}/categories`, {
    next: { revalidate: 3600 },
  });

  if (!res.ok) {
    throw new Error(`Categories API failed: ${res.status}`);
  }

  return res.json();
}

async function getCategoryNews(
  slug: string,
  page: number
): Promise<NewsResponse> {
  const url =
    `${API_URL}/news?category=${encodeURIComponent(slug)}` +
    `&page=${page}&page_size=${PAGE_SIZE}`;

  const res = await fetch(url, {
    next: { revalidate: REVALIDATE },
  });

  if (!res.ok) {
    throw new Error(`Category news API failed: ${res.status}`);
  }

  return res.json();
}

async function getTrending(): Promise<Article[]> {
  const res = await fetch(
    `${API_URL}/news?page=1&page_size=5`,
    {
      next: { revalidate: REVALIDATE },
    }
  );

  if (!res.ok) {
    return [];
  }

  const data: NewsResponse = await res.json();

  return (Array.isArray(data.items) ? data.items : []).map(
    (item) => ({
      ...item,
      image: normalizeImageUrl(item.image),
      image_alt: item.title,
    })
  ) as Article[];
}

export async function generateStaticParams() {
  const categories = await getCategories();

  return categories.map((cat) => ({
    slug: cat.slug,
  }));
}

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;

  const categories = await getCategories();
  const cat = categories.find((item) => item.slug === slug);

  if (!cat) {
    return {
      title: "Category Not Found ",
      robots: { index: false, follow: true },
    };
  }

  const seo = getCategorySEO(cat);

  const requested = Number(pageParam);
  const page =
    Number.isFinite(requested) && requested >= 1
      ? Math.floor(requested)
      : 1;

  const baseUrl = `${SITE_URL}/category/${cat.slug}`;
  const canonical =
    page > 1 ? `${baseUrl}?page=${page}` : baseUrl;

  return {
    title: seo.title,
    description: seo.description,

    alternates: {
      canonical,
    },

    openGraph: {
      title: seo.title,
      description: seo.description,
      url: canonical,
      siteName: "CryptoNestNews",
      type: "website",
      locale: "en_US",
    },

    twitter: {
      card: "summary_large_image",
      title: seo.title,
      description: seo.description,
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
  };
}

function LeadStory({ article }: { article: Article }) {
  return (
    <article className="group">
      <Link
        href={`/news/${article.slug}`}
        className="block overflow-hidden rounded-[4px] bg-secondary"
        aria-label={`Read ${article.title}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={normalizeImageUrl(article.image)}
          alt={article.image_alt || article.title}
          width={1200}
          height={675}
          fetchPriority="high"
          className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]"
        />
      </Link>

      <div className="mt-5">
        <CategoryLabel category={article.category} />

        <h2 className="mt-3 font-display text-[34px] leading-[1.06] text-foreground sm:text-[44px]">
          <Link
            href={`/news/${article.slug}`}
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

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;

  const requested = Number(pageParam);

  const page =
    Number.isFinite(requested) && requested >= 1
      ? Math.floor(requested)
      : 1;

  const categories = await getCategories();
  const cat = categories.find((item) => item.slug === slug);

  if (!cat) {
    notFound();
  }

  const [result, trending] = await Promise.all([
    getCategoryNews(slug, page),
    getTrending(),
  ]);

  const resultItems = (Array.isArray(result.items) ? result.items : [])
    .filter((item) => item.slug && item.title)
    .map((item) => ({
      ...item,
      image: normalizeImageUrl(item.image),
      image_alt: item.title,
    })) as Article[];

  const total = Number(result.total) || 0;
  const pageSize = Number(result.page_size) || PAGE_SIZE;

  const lead = resultItems[0];
  const rest = resultItems.slice(1);

  const pages = Math.max(
    1,
    Math.ceil(total / pageSize)
  );

  const seo = getCategorySEO(cat);

  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: cat.name,
        item: `${SITE_URL}/category/${cat.slug}`,
      },
    ],
  };

  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: seo.title,
    description: seo.description,
    url: `${SITE_URL}/category/${cat.slug}`,
    isPartOf: {
      "@type": "WebSite",
      name: "CryptoNestNews",
      url: SITE_URL,
    },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: resultItems.map((article, index) => ({
        "@type": "ListItem",
        position: (page - 1) * pageSize + index + 1,
        name: article.title,
        url: `${SITE_URL}/news/${article.slug}`,
      })),
    },
  };

  return (
    <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema).replace(/</g, "\\u003c"),
        }}
      />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(collectionSchema).replace(/</g, "\\u003c"),
        }}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: cat.name },
        ]}
      />

      <header className="mt-6 border-b border-border pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
          CryptoNestNews Section
        </p>

        <h1 className="mt-2 font-display text-4xl leading-tight text-foreground sm:text-5xl">
          {seo.keyword}
        </h1>

        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
          {cleanText(cat.intro) || seo.description}
        </p>
      </header>

      {lead && (
        <div className="mt-8">
          <LeadStory article={lead} />
        </div>
      )}

      <div className="mt-12 grid gap-12 lg:grid-cols-[1fr_320px]">

        <div>
          <SectionHeading
            title={`Latest ${cat.name} News`}
            hint={`${total} ${
              total === 1 ? "story" : "stories"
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

          {!resultItems.length && (
            <p className="mt-8 text-sm text-muted-foreground">
              No {seo.keyword.toLowerCase()} have been published in this section yet. Check back for the latest updates.
            </p>
          )}

          {pages > 1 && (
            <nav
              aria-label="Category news pagination"
              className="mt-10 flex items-center gap-2"
            >
              {Array.from({ length: pages }).map((_, index) => {
                const number = index + 1;

                return (
                  <Link
                    key={number}
                    href={
                      number === 1
                        ? `/category/${slug}`
                        : `/category/${slug}?page=${number}`
                    }
                    aria-label={`Page ${number}`}
                    aria-current={
                      number === page ? "page" : undefined
                    }
                    className={`grid h-10 w-10 place-items-center rounded-[3px] border font-mono text-xs transition-colors ${
                      number === page
                        ? "border-primary bg-primary/15 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                    }`}
                  >
                    {number}
                  </Link>
                );
              })}
            </nav>
          )}
        </div>

        <aside className="space-y-8">
          <AdSlot height="h-64" label="Advertisement" />

          <div>
            <SectionHeading title="Latest Crypto Updates" />
            <TrendingList articles={trending} />
          </div>

          <AdSlot height="h-64" label="Advertisement" />
        </aside>

      </div>
    </div>
  );
}
