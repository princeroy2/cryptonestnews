
import { BASE_URL, xmlHeaders } from "@/lib/sitemap";

export const revalidate = 3600;

export async function GET() {
  const files = [
    "static-sitemap.xml",
    "news-sitemap.xml",
    "articles-sitemap.xml",
  ];

  const entries = files.map(
    (file) => `
      <sitemap>
        <loc>${BASE_URL}/${file}</loc>
      </sitemap>`
  );

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join("\n")}
</sitemapindex>`;

  return new Response(xml, { headers: xmlHeaders });
}
