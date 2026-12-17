
"use server";

import { searchNewsFromAPI } from "@/lib/news";

export async function loadMoreNews(page: number) {
  return searchNewsFromAPI("", 30, page);
}
