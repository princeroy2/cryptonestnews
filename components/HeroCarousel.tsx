"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { categoryName } from "@/lib/news";
import { formatDateLong } from "@/lib/format";
import type { Article } from "@/lib/types";

const INTERVAL = 5000;

function Slide({
  article,
  active,
  priority,
}: {
  article: Article;
  active: boolean;
  priority: boolean;
}) {
  return (
    <div
      className={`absolute inset-0 transition-opacity duration-700 ease-out ${
        active ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
      inert={!active || undefined}
      aria-hidden={active ? undefined : "true"}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={article.image}
        alt={article.image_alt}
        loading={priority ? "eager" : "lazy"}
        className={`h-full w-full object-cover transition-transform duration-[7000ms] ease-out ${
          active ? "scale-100" : "scale-[1.07]"
        }`}
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,11,17,0.68)_0%,rgba(8,11,17,0.22)_32%,rgba(8,11,17,0.66)_72%,rgba(8,11,17,0.95)_100%)]"
      />
      <div className="absolute inset-0 flex flex-col justify-end">
        <div className="mx-auto w-full max-w-[1180px] px-4 pb-16 sm:px-6 sm:pb-20">
          <div
            className={`max-w-3xl transition-all duration-700 ease-out ${
              active ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
            }`}
          >
            <div className="flex items-center gap-3">
              <span aria-hidden="true" className="h-[2px] w-7 bg-primary" />
              <Link
                href={`/category/${article.category}`}
                className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary-foreground/80 transition-colors hover:text-primary"
              >
                {categoryName(article.category)}
              </Link>
            </div>
            <h2 className="mt-3 font-display text-[28px] leading-[1.06] text-primary-foreground sm:text-[42px] lg:text-[54px]">
              <Link href={`/news/${article.slug}`} className="transition-opacity hover:opacity-80">
                {article.title}
              </Link>
            </h2>
            <p className="mt-3 hidden max-w-2xl text-sm leading-relaxed text-primary-foreground/70 sm:line-clamp-2">
              {article.excerpt}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-3">
              <time
                dateTime={article.published_at}
                className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary-foreground/60"
              >
                {formatDateLong(article.published_at)}
              </time>
              <span aria-hidden="true" className="h-3 w-px bg-primary-foreground/25" />
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-primary-foreground/60">
                {article.reading_minutes} min read
              </span>
              <Link
                href={`/news/${article.slug}`}
                className="ml-1 inline-flex h-10 items-center gap-2 rounded-[3px] bg-primary px-4 font-heading text-[11px] font-semibold uppercase tracking-[0.12em] text-primary-foreground transition-opacity hover:opacity-90"
              >
                Read full story
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function HeroCarousel({ slides }: { slides: Article[] }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const touchX = useRef<number | null>(null);
  const count = slides.length;

  const go = useCallback(
    (i: number) => {
      if (count) setIndex(((i % count) + count) % count);
    },
    [count],
  );

  useEffect(() => {
    if (paused || count < 2) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % count), INTERVAL);
    return () => clearInterval(id);
  }, [paused, count]);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setPaused(true);
  }, []);

  if (!count) return null;
  const current = slides[index];

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowRight") go(index + 1);
    if (e.key === "ArrowLeft") go(index - 1);
  }
  function onTouchStart(e: React.TouchEvent) {
    touchX.current = e.touches[0].clientX;
  }
  function onTouchEnd(e: React.TouchEvent) {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 45) go(index + (dx < 0 ? 1 : -1));
    touchX.current = null;
  }

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Featured stories"
      className="relative overflow-hidden border-b border-border bg-[#080b11]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
     
      <div className="relative h-[520px] sm:h-[560px] lg:h-[640px]">
        {slides.map((a, i) => (
          <Slide key={a.slug} article={a} active={i === index} priority={i === 0} />
        ))}
        <div className="absolute inset-x-0 bottom-0 z-20">
          <div className="mx-auto flex max-w-[1180px] items-center justify-between gap-4 px-4 pb-4 sm:px-6 sm:pb-5">
            <div className="flex items-center gap-2">
              {slides.map((a, i) => (
                <button
                  key={a.slug}
                  type="button"
                  onClick={() => go(i)}
                  aria-label={`Show story ${i + 1} of ${count}: ${a.title}`}
                  aria-current={i === index ? "true" : undefined}
                  className={`h-[3px] rounded-full transition-all duration-300 ${
                    i === index
                      ? "w-8 bg-primary-foreground"
                      : "w-4 bg-primary-foreground/35 hover:bg-primary-foreground/70"
                  }`}
                />
              ))}
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-primary-foreground/60">
                {String(index + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
              </span>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-border bg-card">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-5 px-4 py-6 sm:px-6 md:flex-row md:items-center md:justify-between">
          <div className="max-w-3xl">
            <p className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-primary">
              <span aria-hidden="true" className="h-[1px] w-6 bg-primary" />
              {categoryName(current.category)}
            </p>
            <p className="mt-2 font-display text-xl leading-snug text-foreground sm:text-2xl">
              {current.title}
            </p>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
              {current.excerpt}
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap items-center gap-4">
            <Link
              href={`/news/${current.slug}`}
              className="inline-flex h-11 items-center gap-2 rounded-[3px] bg-primary px-5 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground transition-opacity hover:opacity-90"
            >
              Read full story
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <a
              href="#latest"
              className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:text-primary"
            >
              Latest news
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
