"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export default function SearchForm({ initialQuery }: { initialQuery: string }) {
  const [value, setValue] = useState(initialQuery);
  const router = useRouter();

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = value.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <form onSubmit={onSubmit} className="mt-5 flex max-w-xl items-center gap-2">
      <input
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search stories, assets, topics"
        aria-label="Search stories"
        className="h-11 w-full rounded-[3px] border border-border bg-card px-3 font-mono text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary"
      />
      <button
        type="submit"
        className="inline-flex h-11 shrink-0 items-center gap-2 rounded-[3px] bg-primary px-4 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground"
      >
        <Search className="h-3.5 w-3.5" />
        Search
      </button>
    </form>
  );
}
