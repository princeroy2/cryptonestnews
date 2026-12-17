type Block =
  | { type: "h2"; text: string; id: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] }
  | { type: "p"; text: string };

function slugify(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function parseContent(content: string): Block[] {
  return content
    .split(/\n\n+/)
    .map((b) => b.trim())
    .filter(Boolean)
    .map((b): Block => {
      if (b.startsWith("## ")) return { type: "h2", text: b.slice(3), id: slugify(b.slice(3)) };
      if (b.startsWith("> ")) return { type: "quote", text: b.slice(2) };
      if (b.startsWith("- "))
        return { type: "list", items: b.split("\n").map((l) => l.replace(/^-\s*/, "")) };
      return { type: "p", text: b };
    });
}

export function TableOfContents({ blocks }: { blocks: Block[] }) {
  const headings = blocks.filter((b): b is Extract<Block, { type: "h2" }> => b.type === "h2");
  if (headings.length < 2) return null;
  return (
    <nav aria-label="Table of contents" className="border-y border-border py-4">
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        In this article
      </p>
      <ol className="mt-3 space-y-2">
        {headings.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              className="text-sm text-foreground/80 transition-colors hover:text-primary"
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function ArticleBody({ blocks }: { blocks: Block[] }) {
  return (
    <div>
      {blocks.map((b, i) => {
        if (b.type === "h2")
          return (
            <h2
              key={i}
              id={b.id}
              className="mt-10 scroll-mt-32 font-display text-2xl leading-snug text-foreground sm:text-[28px]"
            >
              {b.text}
            </h2>
          );
        if (b.type === "quote")
          return (
            <blockquote
              key={i}
              className="my-8 border-l-2 border-primary pl-5 font-display text-xl leading-relaxed text-foreground/90"
            >
              {b.text}
            </blockquote>
          );
        if (b.type === "list")
          return (
            <ul key={i} className="my-6 space-y-2.5">
              {b.items.map((item) => (
                <li key={item} className="flex gap-3 text-[17px] leading-relaxed text-foreground/85">
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
          );
        return (
          <p key={i} className="mt-5 text-[17px] leading-[1.75] text-foreground/85">
            {b.text}
          </p>
        );
      })}
    </div>
  );
}
