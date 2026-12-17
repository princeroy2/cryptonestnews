"use client";

import { useState, useTransition } from "react";
import { ArrowRight } from "lucide-react";
import NewsCard from "./NewsCard";
import { loadMoreNews } from "@/app/actions";
import type { Article } from "@/lib/types";

export default function LatestFeed({
  initial,
  initialHasMore,
}: {
  initial: Article[];
  initialHasMore: boolean;
}) {
  const [items, setItems] = useState<Article[]>(initial);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(initialHasMore);
  const [pending, startTransition] = useTransition();

  function loadMore() {
    startTransition(async () => {
      const next = await loadMoreNews(page + 1);
      setItems((prev) => [...prev, ...next.items]);
      setPage(next.page);
      setHasMore(next.hasMore);
    });
  }

  return (
    <>
      <div className="mt-7 space-y-6">
        {items.map((a) => (
          <NewsCard key={a.slug} article={a} />
        ))}
      </div>
      {hasMore && (
        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={pending}
            className="inline-flex h-11 items-center gap-2 rounded-[3px] border border-border px-6 font-heading text-xs font-semibold uppercase tracking-[0.14em] text-foreground transition-colors hover:border-primary/60 hover:text-primary disabled:opacity-50"
          >
            {pending ? "Loading" : "Load more stories"}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </>
  );
}
