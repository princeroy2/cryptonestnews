
import {
  API_URL,
  STATIC_PAGES,
  createUrlEntry,
  createUrlSet,
  xmlHeaders,
} from "@/lib/sitemap";

export const revalidate = 3600;

export async function GET() {
  let entries = STATIC_PAGES.map((path) =>
    createUrlEntry(path)
  );

  try {
    if (API_URL) {
      const response = await fetch(`${API_URL}/categories`, {
        next: { revalidate: 3600 },
      });

      if (response.ok) {
        const categories = await response.json();

        if (Array.isArray(categories)) {
          entries.push(
            ...categories
              .filter((cat) => cat.slug)
              .map((cat) =>
                createUrlEntry(
                  `/category/${encodeURIComponent(cat.slug)}`
                )
              )
          );
        }
      }
    }
  } catch (error) {
    console.error("Static sitemap categories failed:", error);
  }

  return new Response(createUrlSet(entries), {
    headers: xmlHeaders,
  });
}
