import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Page not found — CryptoNestNews" };

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[70vh] max-w-[820px] flex-col justify-center px-4 py-16 sm:px-6">
      <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-primary">Error 404</p>
      <h1 className="mt-4 font-display text-5xl leading-none text-foreground sm:text-7xl">
        This page did not make the edition.
      </h1>
      <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted-foreground">
        The page you asked for is not here. It may have moved, or it may never have existed. The
        newsroom is still where you left it.
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-[3px] bg-primary px-5 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground"
        >
          Back to the front page
        </Link>
        <Link
          href="/category/markets"
          className="inline-flex h-11 items-center rounded-[3px] border border-border px-5 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-foreground transition-colors hover:border-primary/50 hover:text-primary"
        >
          Market analysis
        </Link>
      </div>
    </div>
  );
}
