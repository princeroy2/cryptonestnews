import Link from "next/link";
import Logo from "./Logo";
import { categories } from "@/lib/news";

const linkCls = "text-sm text-muted-foreground transition-colors hover:text-primary";
const subLinkCls =
  "font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground transition-colors hover:text-foreground";

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-border bg-card/40">
      <div className="mx-auto max-w-[1180px] px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted-foreground">
              CryptoNestNews is an independent digital asset publication covering markets, policy
              and infrastructure for readers who need to understand the market, not just follow it.
            </p>
            <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              cryptonestnews.com
            </p>
          </div>
          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-foreground">
              Sections
            </h2>
            <ul className="mt-4 space-y-2.5">
              {categories.slice(0, 5).map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className={linkCls}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-foreground">
              More
            </h2>
            <ul className="mt-4 space-y-2.5">
              {categories.slice(5).map((c) => (
                <li key={c.slug}>
                  <Link href={`/category/${c.slug}`} className={linkCls}>
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-mono text-[10px] uppercase tracking-[0.2em] text-foreground">
              Publication
            </h2>
            <ul className="mt-4 space-y-2.5">
              {[
                { label: "About us", to: "/about" },
                { label: "Authors", to: "/authors" },
                { label: "Contact", to: "/contact" },
                { label: "Advertise", to: "/advertise" },
                { label: "Editorial policy", to: "/editorial-policy" },
                { label: "Search", to: "/search" },
              ].map((l) => (
                <li key={l.to}>
                  <Link href={l.to} className={linkCls}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-col gap-4 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            © 2026 CryptoNestNews. All rights reserved.
          </p>
          <div className="flex flex-wrap gap-5">
            {[
              { label: "Privacy policy", to: "/privacy" },
              { label: "Terms", to: "/terms" },
              { label: "Disclaimer", to: "/disclaimer" },
            ].map((l) => (
              <Link key={l.to} href={l.to} className={subLinkCls}>
                {l.label}
              </Link>
            ))}
            {[
              { label: "RSS feed", href: "/api/rss" },
              { label: "Sitemap", href: "/api/sitemap" },
            ].map((l) => (
              <a key={l.href} href={l.href} className={subLinkCls}>
                {l.label}
              </a>
            ))}
          </div>
        </div>
        <p className="mt-6 max-w-3xl text-xs leading-relaxed text-muted-foreground/70">
          CryptoNestNews publishes editorial and market commentary, not investment advice. Nothing
          on this site is a recommendation to buy or sell any asset.
        </p>
      </div>
    </footer>
  );
}
