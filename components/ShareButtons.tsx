"use client";

import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { SITE_URL } from "@/lib/site";
import type { Article } from "@/lib/types";

const btn =
  "rounded-[3px] border border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground";

export default function ShareButtons({ article }: { article: Article }) {
  const [copied, setCopied] = useState(false);
  const url = `${SITE_URL}/news/${article.slug}`;
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(article.title);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        Share
      </span>
      <a
        href={`https://x.com/intent/post?url=${u}&text=${t}`}
        target="_blank"
        rel="noreferrer"
        className={btn}
      >
        X
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`}
        target="_blank"
        rel="noreferrer"
        className={btn}
      >
        LinkedIn
      </a>
      <button type="button" onClick={copy} className={`inline-flex items-center gap-1.5 ${btn}`}>
        {copied ? <Check className="h-3 w-3" /> : <Link2 className="h-3 w-3" />}
        {copied ? "Copied" : "Copy link"}
      </button>
    </div>
  );
}
