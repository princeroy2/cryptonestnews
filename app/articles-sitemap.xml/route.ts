
import {
  createUrlEntry,
  createUrlSet,
  fetchSitemapItems,
  xmlHeaders,
} from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const articles = await fetchSitemapItems("articles");

  const entries = articles.map((item) =>
    createUrlEntry(
      `/articles/${encodeURIComponent(item.slug)}`,
      item.modified_at || item.published_at
    )
  );

  return new Response(createUrlSet(entries), {
    headers: xmlHeaders,
  });
}
