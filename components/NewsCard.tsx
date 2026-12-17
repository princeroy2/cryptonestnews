import Link from "next/link";
import { categoryName } from "@/lib/news";
import { formatDate } from "@/lib/format";
import type { Article } from "@/lib/types";

export function CategoryLabel({ category }: { category: string }) {
  return (
    <Link
      href={`/category/${category}`}
      className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary transition-opacity hover:opacity-70"
    >
      {categoryName(category)}
    </Link>
  );
}

export function ArticleMeta({ article }: { article: Article }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 font-mono text-[10px] uppercase tracking-[0.14em] text-muted-foreground">
      <span className="text-foreground/80">{article.author}</span>
      <span aria-hidden="true">·</span>
      <time dateTime={article.published_at}>{formatDate(article.published_at)}</time>
      <span aria-hidden="true">·</span>
      <span>{article.reading_minutes} min read</span>
    </p>
  );
}

export default function NewsCard({
  article,
  variant = "row",
}: {
  article: Article;
  variant?: "row" | "tile";
}) {
  if (variant === "tile") {
   
    return (
      
      <article className="group flex h-full flex-col">
        <Link
          href={`/news/${article.slug}`}
          className="block overflow-hidden rounded-[4px] bg-secondary"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={article.image}
            alt={article.image_alt}
            className="aspect-[16/10] w-full transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </Link>
        <div className="mt-4 flex flex-1 flex-col">
          <CategoryLabel category={article.category} />
          <h3 className="mt-2 font-display text-xl leading-snug text-foreground">
            <Link
              href={`/news/${article.slug}`}
              className="transition-colors hover:text-primary"
            >
              {article.title}
            </Link>
          </h3>
          <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
            {article.excerpt}
          </p>
          <div className="mt-auto pt-3">
            <ArticleMeta article={article} />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group grid gap-5 border-b border-border/70 pb-6 sm:grid-cols-[220px_1fr]">
      <Link
        href={`/news/${article.slug}`}
        className="block overflow-hidden rounded-[4px] bg-secondary"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
           src={article.image || "/images/default.jpeg"}
  alt={article.image_alt || article.title || "Crypto news"}
          className="aspect-[16/10] transition-transform duration-500 group-hover:scale-[1.03] sm:aspect-[4/3]"
        />
      </Link>
      <div className="flex flex-col">
        <CategoryLabel category={article.category} />
        <h3 className="mt-2 font-display text-[22px] leading-tight text-foreground">
          <Link href={`/news/${article.slug}`} className="transition-colors hover:text-primary">
            {article.title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
          {article.excerpt}
        </p>
        <div className="mt-auto pt-3">
          <ArticleMeta article={article} />
        </div>
      </div>
    </article>
  );
}
