import Breadcrumbs from "./Breadcrumbs";
import { formatDateLong } from "@/lib/format";
import type { LegalPageData } from "@/lib/legal";

export default function LegalPage({ page }: { page: LegalPageData }) {
  return (
    <div className="mx-auto max-w-[820px] px-4 py-8 sm:px-6">
      <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: page.title }]} />
      <header className="mt-6 border-b border-border pb-6">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
          Publication policy
        </p>
        <h1 className="mt-3 font-display text-4xl leading-tight text-foreground sm:text-5xl">
          {page.title}
        </h1>
        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{page.intro}</p>
        <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
          Last updated {formatDateLong(page.updated)}
        </p>
      </header>
      <div className="mt-8 space-y-9">
        {page.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="font-display text-2xl leading-snug text-foreground">{s.heading}</h2>
            {s.paragraphs.map((p) => (
              <p key={p} className="mt-3 text-[17px] leading-[1.75] text-foreground/85">
                {p}
              </p>
            ))}
          </section>
        ))}
      </div>
      <p className="mt-10 border-t border-border pt-5 text-xs leading-relaxed text-muted-foreground/80">
        This page is a starting template for launch. Have it reviewed before you rely on it.
      </p>
    </div>
  );
}
