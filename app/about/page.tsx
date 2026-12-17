
import type { Metadata } from "next";
import Link from "next/link";
import AdSlot from "@/components/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";

const SITE_URL = "https://cryptonestnews.com";

export const metadata: Metadata = {
  title: "About CryptoNestNews | Independent Crypto News",
  description:
    "Learn about CryptoNestNews, an independent crypto news publication covering Bitcoin, Ethereum, blockchain, DeFi, digital asset markets and crypto policy.",

  alternates: {
    canonical: `${SITE_URL}/about`,
  },

  openGraph: {
    title: "About CryptoNestNews | Independent Crypto News",
    description:
      "Learn about CryptoNestNews, our cryptocurrency news coverage, editorial standards and approach to reporting on Bitcoin, Ethereum and digital assets.",
    url: `${SITE_URL}/about`,
    siteName: "CryptoNestNews",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "About CryptoNestNews | Independent Crypto News",
    description:
      "Discover CryptoNestNews, our crypto news coverage and editorial standards for Bitcoin, Ethereum, DeFi and blockchain.",
  },
};

const readers = [
  {
    label: "Everyday investors",
    body: "Readers who hold digital assets and want reliable cryptocurrency news explaining market movements, Bitcoin and Ethereum developments, and the factors that may affect their investments.",
  },
  {
    label: "Traders and analysts",
    body: "Readers looking for crypto market analysis, digital asset trends, market structure, fund flows and developments that influence cryptocurrency markets.",
  },
  {
    label: "Newcomers",
    body: "Readers learning about cryptocurrency, blockchain technology and digital assets who want clear explanations without unnecessary technical jargon.",
  },
  {
    label: "Builders and founders",
    body: "Readers following blockchain infrastructure, decentralized finance, crypto regulation and the technology shaping the digital asset industry.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "About" },
        ]}
      />

      <header className="mt-6 max-w-3xl border-b border-border pb-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
          About us
        </p>

        <h1 className="mt-3 font-display text-4xl leading-tight text-foreground sm:text-5xl">
          About CryptoNestNews: Independent Cryptocurrency News
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          CryptoNestNews is an independent digital asset news publication
          covering Bitcoin, Ethereum, cryptocurrency markets, decentralized
          finance (DeFi), blockchain infrastructure and crypto policy. We
          explain important developments in the cryptocurrency industry
          for investors, traders, newcomers and builders around the world.
        </p>
      </header>

      <section className="mt-10 grid gap-10 lg:grid-cols-[1.5fr_1fr]">
        <div className="space-y-5 text-[17px] leading-[1.75] text-foreground/85">
          <p>
            Cryptocurrency markets move quickly, and understanding the
            reasons behind market developments matters. CryptoNestNews
            aims to make crypto news easier to understand by explaining
            what happened, why it matters and how it relates to the wider
            digital asset industry.
          </p>

          <p>
            Our coverage includes Bitcoin and Ethereum developments,
            cryptocurrency market movements, institutional investment,
            exchange-traded funds, decentralized finance, stablecoins,
            blockchain technology and digital asset regulation. We aim
            to explain the facts and context behind these developments
            rather than simply repeat headlines.
          </p>

          <p>
            We distinguish news reporting from market analysis and
            commentary. Our coverage aims to identify relevant sources,
            explain important context and avoid presenting speculation
            or unsupported price predictions as established facts.
          </p>
        </div>

        <div className="space-y-4">
          <div className="rounded-[4px] border border-border bg-card p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              Editorial standard
            </p>

            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              We aim to explain the facts, identify sources and
              distinguish reporting from opinion. Learn more about
              our{" "}
              <Link
                href="/editorial-policy"
                className="text-foreground underline decoration-primary/40 underline-offset-4"
              >
                editorial policy
              </Link>
              .
            </p>
          </div>

          <div className="rounded-[4px] border border-border bg-card p-6">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
              Independence
            </p>

            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Advertising is handled separately from editorial
              coverage. Advertisers do not determine our editorial
              reporting, and sponsored content is identified as such.
            </p>
          </div>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
          Who Reads CryptoNestNews
        </h2>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {readers.map((r) => (
            <div
              key={r.label}
              className="rounded-[4px] border border-border bg-card p-5"
            >
              <h3 className="font-display text-xl leading-snug text-foreground">
                {r.label}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {r.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 grid gap-8 border-t border-border pt-10 lg:grid-cols-2">
        <div>
          <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
            Cryptocurrency Topics We Cover
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Our coverage spans Bitcoin, Ethereum, altcoins,
            cryptocurrency markets, decentralized finance (DeFi),
            blockchain infrastructure, NFTs, AI and crypto,
            stablecoins and digital asset regulation. Each story
            is organized into its relevant coverage section.
          </p>

          <Link
            href="/contact"
            className="mt-4 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground transition-colors hover:text-primary"
          >
            Talk to the desk
          </Link>
        </div>

        <AdSlot height="h-40" label="Advertisement" />
      </section>
    </div>
  );
}
