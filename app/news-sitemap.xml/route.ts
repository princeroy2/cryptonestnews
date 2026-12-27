
import {
  createUrlEntry,
  createUrlSet,
  fetchSitemapItems,
  xmlHeaders,
} from "@/lib/sitemap";

export const dynamic = "force-dynamic";

export async function GET() {
  const news = await fetchSitemapItems("news");

  const entries = news.map((item) =>
    createUrlEntry(
      `/news/${encodeURIComponent(item.slug)}`,
      item.modified_at || item.published_at
    )
  );

  return new Response(createUrlSet(entries), {
    headers: xmlHeaders,
  });
}
