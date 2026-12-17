import Link from "next/link";
import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/types";

export default function TrendingList({ articles = [] }: { articles?: Article[] }) {
  return (
    <ol className="divide-y divide-border/70">
      {articles.map((a, i) => (
        <li key={a.slug} className="flex gap-4 py-4">
          <span className="w-6 shrink-0 font-mono text-sm tabular-nums text-primary/70">
            {String(i + 1).padStart(2, "0")}
          </span>
          <div>
            <h3 className="font-display text-[17px] leading-snug text-foreground">
              <Link href={`/news/${a.slug}`} className="transition-colors hover:text-primary">
                {a.title}
              </Link>
            </h3>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
              {formatDate(a.published_at)} · {a.reading_minutes} min
            </p>
          </div>
        </li>
      ))}
    </ol>
  );
}
