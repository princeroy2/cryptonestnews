
type Block =
  | { type: "h2"; text: string; id: string }
  | { type: "quote"; text: string }
  | { type: "list"; items: string[] }
  | { type: "numbered-list"; items: string[] }
  | { type: "p"; text: string };

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

export function parseContent(content: string): Block[] {
  if (!content || typeof content !== "string") {
    return [];
  }

  const lines = content.replace(/\r\n/g, "\n").split("\n");

  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let listItems: string[] = [];
  let numberedItems: string[] = [];
  let quoteLines: string[] = [];

  const usedIds = new Set<string>();

  function flushParagraph() {
    const text = paragraph.join(" ").trim();

    if (text) {
      blocks.push({ type: "p", text });
    }

    paragraph = [];
  }

  function flushList() {
    if (listItems.length) {
      blocks.push({
        type: "list",
        items: [...listItems],
      });
      listItems = [];
    }
  }

  function flushNumberedList() {
    if (numberedItems.length) {
      blocks.push({
        type: "numbered-list",
        items: [...numberedItems],
      });
      numberedItems = [];
    }
  }

  function flushQuote() {
    const text = quoteLines.join(" ").trim();

    if (text) {
      blocks.push({
        type: "quote",
        text,
      });
    }

    quoteLines = [];
  }

  function flushAll() {
    flushParagraph();
    flushList();
    flushNumberedList();
    flushQuote();
  }

  for (const rawLine of lines) {
    const line = rawLine.trim();

    if (!line) {
      flushAll();
      continue;
    }

    if (line.startsWith("## ")) {
      flushAll();

      const heading = line.slice(3).trim();

      if (heading) {
        const baseId = slugify(heading) || "section";
        let id = baseId;
        let count = 2;

        while (usedIds.has(id)) {
          id = `${baseId}-${count++}`;
        }

        usedIds.add(id);

        blocks.push({
          type: "h2",
          text: heading,
          id,
        });
      }

      continue;
    }

    if (line.startsWith("> ")) {
      flushParagraph();
      flushList();
      flushNumberedList();

      quoteLines.push(line.slice(2).trim());
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      flushParagraph();
      flushNumberedList();
      flushQuote();

      listItems.push(line.replace(/^[-*]\s+/, "").trim());
      continue;
    }

    if (/^\d+[.)]\s+/.test(line)) {
      flushParagraph();
      flushList();
      flushQuote();

      numberedItems.push(
        line.replace(/^\d+[.)]\s+/, "").trim()
      );
      continue;
    }

    if (quoteLines.length) {
      flushQuote();
    }

    if (listItems.length || numberedItems.length) {
      flushList();
      flushNumberedList();
    }

    paragraph.push(line);
  }

  flushAll();

  return blocks;
}

export function TableOfContents({
  blocks,
}: {
  blocks: Block[];
}) {
  const headings = blocks.filter(
    (block): block is Extract<Block, { type: "h2" }> =>
      block.type === "h2"
  );

  if (headings.length < 2) return null;

  return (
    <nav
      aria-label="Table of contents"
      className="border-y border-border py-4"
    >
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        In this article
      </p>

      <ol className="mt-3 space-y-2">
        {headings.map((heading) => (
          <li key={heading.id}>
            <a
              href={`#${heading.id}`}
              className="text-sm text-foreground/80 transition-colors hover:text-primary"
            >
              {heading.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

export default function ArticleBody({
  blocks,
}: {
  blocks: Block[];
}) {
  return (
    <div>
      {blocks.map((block, index) => {
        if (block.type === "h2") {
          return (
            <h2
              key={block.id}
              id={block.id}
              className="mt-10 scroll-mt-32 font-display text-2xl leading-snug text-foreground sm:text-[28px]"
            >
              {block.text}
            </h2>
          );
        }

        if (block.type === "quote") {
          return (
            <blockquote
              key={index}
              className="my-8 border-l-2 border-primary pl-5 font-display text-xl leading-relaxed text-foreground/90"
            >
              {block.text}
            </blockquote>
          );
        }

        if (block.type === "list") {
          return (
            <ul
              key={index}
              className="my-6 space-y-2.5"
            >
              {block.items.map((item, itemIndex) => (
                <li
                  key={`${index}-${itemIndex}`}
                  className="flex gap-3 text-[17px] leading-relaxed text-foreground/85"
                >
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-primary" />
                  {item}
                </li>
              ))}
            </ul>
          );
        }

        if (block.type === "numbered-list") {
          return (
            <ol
              key={index}
              className="my-6 list-decimal space-y-2.5 pl-6"
            >
              {block.items.map((item, itemIndex) => (
                <li
                  key={`${index}-${itemIndex}`}
                  className="text-[17px] leading-relaxed text-foreground/85"
                >
                  {item}
                </li>
              ))}
            </ol>
          );
        }

        return (
          <p
            key={index}
            className="mt-5 text-[17px] leading-[1.75] text-foreground/85"
          >
            {block.text}
          </p>
        );
      })}
    </div>
  );
}
