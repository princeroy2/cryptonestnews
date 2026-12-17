
import { SITE_URL } from "@/lib/site";

export const BASE_URL = "https://cryptonestnews.com"

export const API_URL = process.env.NEWS_API_URL?.replace(/\/+$/, "");

export const STATIC_PAGES = [
  "/",
  "/about",
  "/authors",
  "/advertise",
  "/contact",
  "/editorial-policy",
  "/privacy",
  "/terms",
  "/disclaimer",
];

export function escapeXml(value: string): string {
  return value.replace(/[<>&'"]/g, (char) => {
    const entities: Record<string, string> = {
      "<": "&lt;",
      ">": "&gt;",
      "&": "&amp;",
      "'": "&apos;",
      '"': "&quot;",
    };

    return entities[char];
  });
}

export function createUrlEntry(
  path: string,
  lastModified?: string
): string {
  const lastmod = lastModified
    ? `<lastmod>${escapeXml(lastModified)}</lastmod>`
    : "";

  return `
    <url>
      <loc>${escapeXml(`${BASE_URL}${path}`)}</loc>
      ${lastmod}
    </url>`;
}

export function createUrlSet(entries: string[]): string {
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</urlset>`;
}

export async function fetchSitemapItems(endpoint: "news" | "articles") {
  if (!API_URL) {
    console.error("NEWS_API_URL is not configured");
    return [];
  }

  const items: Array<{
    slug: string;
    published_at?: string;
    modified_at?: string | null;
  }> = [];

  const pageSize = 100;
  let page = 1;
  let total = 0;

  try {
    while (true) {
      const params = new URLSearchParams({
        page: String(page),
        page_size: String(pageSize),
      });

      const response = await fetch(
        `${API_URL}/${endpoint}?${params.toString()}`,
        { cache: "no-store" }
      );

      if (!response.ok) {
        throw new Error(`${endpoint} API: ${response.status}`);
      }

      const data = await response.json();

      if (!Array.isArray(data.items)) break;

      total = Number(data.total) || 0;

      items.push(
        ...data.items.filter(
          (item: { slug?: string }) =>
            typeof item.slug === "string" &&
            item.slug.trim().length > 0
        )
      );

      if (
        data.items.length < pageSize ||
        (total > 0 && page * pageSize >= total)
      ) {
        break;
      }

      page++;
    }
  } catch (error) {
    console.error(`Sitemap ${endpoint} failed:`, error);
  }

  return items;
}

export const xmlHeaders = {
  "Content-Type": "application/xml; charset=utf-8",
  "Cache-Control": "public, max-age=3600, s-maxage=3600",
};
