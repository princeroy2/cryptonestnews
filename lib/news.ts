// import articlesData from "./data/articles.json";
// import categoriesData from "./data/categories.json";
// import headlinesData from "./data/headlines.json";
// import type { Article, Category, Paged } from "./types";

// export const articles = articlesData as Article[];
// export const categories = categoriesData as Category[];
// export const headlines = headlinesData as string[];

// const DEFAULT_PAGE_SIZE = 5;

// export function categoryName(slug: string) {
//   return categories.find((c) => c.slug === slug)?.name || slug;
// }

// function byDateDesc(list: Article[]) {
//   return [...list].sort(
//     (a, b) => new Date(b.published_at).getTime() - new Date(a.published_at).getTime(),
//   );
// }

// export function listNews({
//   category,
//   search,
//   page = 1,
//   pageSize = DEFAULT_PAGE_SIZE,
// }: { category?: string; search?: string; page?: number; pageSize?: number } = {}): Paged {
//   let list = byDateDesc(articles);
//   if (category) list = list.filter((a) => a.category === category);
//   if (search) {
//     const q = search.trim().toLowerCase();
//     list = list.filter((a) =>
//       `${a.title} ${a.excerpt} ${a.tags.join(" ")} ${a.author}`.toLowerCase().includes(q),
//     );
//   }
//   const start = (page - 1) * pageSize;
//   return {
//     items: list.slice(start, start + pageSize),
//     total: list.length,
//     page,
//     pageSize,
//     hasMore: start + pageSize < list.length,
//   };
// }

// export function getArticle(slug: string) {
//   return articles.find((a) => a.slug === slug) || null;
// }

// export function getRelated(article: Article, limit = 3) {
//   return byDateDesc(articles)
//     .filter((a) => a.slug !== article.slug)
//     .slice(0, limit);
// }

// export function getTrending(limit = 5) {
//   return byDateDesc(articles.filter((a) => a.trending_rank))
//     .sort((a, b) => (a.trending_rank ?? 0) - (b.trending_rank ?? 0))
//     .slice(0, limit);
// }

// export function getLearn(limit = 3) {
//   return byDateDesc(articles.filter((a) => a.category === "learn")).slice(0, limit);
// }

// export function getHomeData() {
//   const sorted = byDateDesc(articles);
//   return {
//     featured: sorted.filter((a) => a.featured).slice(0, 3),
//     latest: listNews({ page: 1 }),
//     trending: getTrending(5),
//     analysis: sorted.filter((a) => a.category === "markets").slice(0, 3),
//     learn: getLearn(3),
//   };
// }

// export function getAdjacent(slug: string) {
//   const sorted = byDateDesc(articles);
//   const i = sorted.findIndex((a) => a.slug === slug);
//   return {
//     previous: i > 0 ? sorted[i - 1] : null,
//     next: i >= 0 && i < sorted.length - 1 ? sorted[i + 1] : null,
//   };
// }



import articlesData from "./data/articles.json";
import categoriesData from "./data/categories.json";
import type { Article, Category, Paged } from "./types";

export const articles = articlesData as Article[];
export const categories = categoriesData as Category[];

// Dynamic headlines from Django API

export interface NewsHeadline {
  id?: number;
  title: string;
  slug: string;
  published_at: string;
  category?: string;
  source?: string;
  author?: string | null;
  description?: string;
  full_text?: string;
  modified_at?: string | null;
  source_url?: string;
  url?: string;
  image?: string | null;
  created_at?: string;
}

interface NewsApiResponse {
  total: number;
  page: number;
  page_size: number;
  items: NewsHeadline[];
}


const NEWS_API = "https://www.crytponews.fun";


export async function getHeadlines(
  page = 1,
  pageSize = 20
): Promise<NewsHeadline[]> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });

    const response = await fetch(
      `${NEWS_API}/news?${params.toString()}`,
      {
        next: { revalidate: 60 },
      }
    );

    if (!response.ok) {
      throw new Error(`News API error: ${response.status}`);
    }

    const data: NewsApiResponse = await response.json();

    return data.items || [];
  } catch (error) {
    console.error("Failed to fetch headlines:", error);
    return [];
  }
}





export async function getarticles(
  page = 1,
  pageSize = 20
): Promise<NewsHeadline[]> {
  try {
    const params = new URLSearchParams({
      page: String(page),
      page_size: String(pageSize),
    });

    const response = await fetch(
      `${NEWS_API}/articles?${params.toString()}`,
      {
        next: { revalidate: 60 },
      }
    );

    if (!response.ok) {
      throw new Error(`Articles API error: ${response.status}`);
    }

    const data: NewsApiResponse = await response.json();

    return data.items || [];
  } catch (error) {
    console.error("Failed to fetch articles:", error);
    return [];
  }
}


export async function getNewsBySlug(slug: string) {
  const apiUrl = `${NEWS_API}/news/${encodeURIComponent(slug)}`;

  try {
    console.log("Fetching article:", apiUrl);

    const response = await fetch(apiUrl, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    console.log("Article API Status:", response.status);

    if (!response.ok) {
      console.error("Article API failed:", response.status);
      return null;
    }

    const data = await response.json();

    if (!data || !data.slug) {
      console.error("Invalid article data:", data);
      return null;
    }

    console.log("Article successfully fetched:", data.title);

    return data;

  } catch (error) {
    console.error("Failed to fetch article:", error);
    return null;
  }
}
export async function getArticleBySlug(slug: string) {
  const apiUrl = `${NEWS_API}/articles/slug/${encodeURIComponent(slug)}`;

  try {
    console.log("Fetching article:", apiUrl);

    const response = await fetch(apiUrl, {
      cache: "no-store",
      headers: {
        Accept: "application/json",
      },
    });

    console.log("Article API Status:", response.status);

    if (!response.ok) {
      console.error("Article API failed:", response.status);
      return null;
    }

    const data = await response.json();

    if (!data || !data.slug) {
      console.error("Invalid article data:", data);
      return null;
    }

    console.log("Article successfully fetched:", data.title);

    return data;

  } catch (error) {
    console.error("Failed to fetch article:", error);
    return null;
  }
}

const DEFAULT_PAGE_SIZE = 5;

export function categoryName(slug: string) {
  return categories.find((c) => c.slug === slug)?.name || slug;
}

function byDateDesc(list: Article[]) {
  return [...list].sort(
    (a, b) =>
      new Date(b.published_at).getTime() -
      new Date(a.published_at).getTime()
  );
}


export async function searchNewsFromAPI(
  search: string,
  pageSize = 30,
  page = 1
): Promise<Paged> {
  const params = new URLSearchParams({
    q: search,
    page: String(page),
    page_size: String(pageSize),
  });

  const response = await fetch(
    `${NEWS_API}/news?${params.toString()}`,
    { cache: "no-store" }
  );

  if (!response.ok) {
    throw new Error(`Search API failed: ${response.status}`);
  }

  const data = await response.json();

  return {
    items: data.items.map((item: any) => ({
      ...item,
      excerpt: item.description ?? item.excerpt ?? "",
      image_alt: item.title,
      tags: item.tags ?? [],
      author: item.author ?? "",
    })),
    total: data.total,
    page: data.page,
    pageSize: data.page_size,
    hasMore: data.page * data.page_size < data.total,
  };
}


export function getArticle(slug: string) {
  return articles.find((a) => a.slug === slug) || null;
}

export function getRelated(article: Article, limit = 3) {
  return byDateDesc(articles)
    .filter((a) => a.slug !== article.slug)
    .slice(0, limit);
}

export function getTrending(limit = 5) {
  return byDateDesc(articles.filter((a) => a.trending_rank))
    .sort(
      (a, b) =>
        (a.trending_rank ?? 0) - (b.trending_rank ?? 0)
    )
    .slice(0, limit);
}

export function getLearn(limit = 3) {
  return byDateDesc(
    articles.filter((a) => a.category === "learn")
  ).slice(0, limit);
}

export function getHomeData() {
  const sorted = byDateDesc(articles);

  return {
    featured: sorted.filter((a) => a.featured).slice(0, 3),
    latest: searchNewsFromAPI("", 30),
    trending: getTrending(5),
    analysis: sorted
      .filter((a) => a.category === "markets")
      .slice(0, 3),
    learn: getLearn(3),
  };
}

export function getAdjacent(slug: string) {
  const sorted = byDateDesc(articles);
  const i = sorted.findIndex((a) => a.slug === slug);

  return {
    previous: i > 0 ? sorted[i - 1] : null,
    next: i >= 0 && i < sorted.length - 1
      ? sorted[i + 1]
      : null,
  };
}
