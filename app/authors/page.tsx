
import type { Metadata } from "next";
import Breadcrumbs from "@/components/Breadcrumbs";
import { SITE_URL } from "@/lib/site";

const PAGE_URL = `${SITE_URL}/authors`;

export const metadata: Metadata = {
  title: "Crypto News Authors & Editorial Team ",

  description:
    "Meet the CryptoNestNews editorial team. Learn how our crypto news desk covers Bitcoin, Ethereum, digital assets, blockchain technology and market developments.",

  alternates: {
    canonical: PAGE_URL,
  },

  openGraph: {
    title: "Crypto News Authors & Editorial Team ",
    description:
      "Meet the editorial team behind CryptoNestNews and discover how we cover cryptocurrency markets, Bitcoin, Ethereum and blockchain developments.",
    url: PAGE_URL,
    siteName: "CryptoNestNews",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Crypto News Authors & Editorial Team ",
    description:
      "Meet the CryptoNestNews editorial team and learn about our cryptocurrency reporting and analysis.",
  },
};

const desks = [
  {
    role: "Markets Desk",
    focus:
      "Cryptocurrency market developments, price movements, capital flows, derivatives activity and positioning across digital assets.",
  },
  {
    role: "Protocols Desk",
    focus:
      "Ethereum, Layer 2 networks, decentralized applications and the economics of blockchain infrastructure.",
  },
  {
    role: "Policy Desk",
    focus:
      "Cryptocurrency regulation, licensing, enforcement, taxation and policy developments affecting digital assets.",
  },
  {
    role: "Emerging Technology Desk",
    focus:
      "AI agents, blockchain innovation, digital collectibles, tokenization and emerging onchain technologies.",
  },
];

const editorialPrinciples = [
  {
    title: "Source transparency",
    description:
      "We identify available sources and references so readers can better understand where reported information comes from.",
  },
  {
    title: "Clear reporting",
    description:
      "Our coverage aims to explain cryptocurrency developments, relevant mechanisms and their potential significance.",
  },
  {
    title: "Editorial independence",
    description:
      "Editorial reporting is kept separate from advertising and sponsored commercial placements.",
  },
  {
    title: "Reporting and analysis",
    description:
      "We distinguish reported developments from analysis and commentary to help readers understand the context.",
  },
];

export default function AuthorsPage() {
  const profileSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${PAGE_URL}#profile`,
    name: "CryptoNestNews Authors and Editorial Team",
    description:
      "Meet the CryptoNestNews editorial desk and learn about its cryptocurrency reporting and coverage areas.",
    url: PAGE_URL,
    mainEntity: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#editorial-team`,
      name: "CryptoNestNews Editorial Desk",
      description:
        "The editorial team responsible for cryptocurrency reporting and analysis at CryptoNestNews.",
      url: PAGE_URL,
      parentOrganization: {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "CryptoNestNews",
        url: SITE_URL,
      },
    },
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "CryptoNestNews",
      url: SITE_URL,
    },
  };

  const jsonLd = JSON.stringify(profileSchema).replace(
    /</g,
    "\\u003c"
  );

  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd,
        }}
      />

      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Authors" },
        ]}
      />

      {/* Page introduction */}
      <header className="mt-6 max-w-3xl border-b border-border pb-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
          Our Editorial Team
        </p>

        <h1 className="mt-3 font-display text-4xl leading-tight text-foreground sm:text-5xl">
          CryptoNestNews Authors &amp; Editorial Team
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Meet the editorial team behind CryptoNestNews. Our
          cryptocurrency news desk covers Bitcoin, Ethereum,
          digital asset markets, blockchain technology, financial
          developments and the wider crypto industry. Learn about
          our editorial responsibilities, reporting approach and
          the specialist areas covered by our newsroom.
        </p>
      </header>

      {/* Editorial identity */}
      <section
        className="mt-10"
        aria-labelledby="editorial-identity"
      >
        <h2
          id="editorial-identity"
          className="font-display text-2xl text-foreground"
        >
          Meet the CryptoNestNews Editorial Desk
        </h2>

        <div className="mt-5 rounded-[4px] border border-border bg-card p-6">
          <div className="flex items-center gap-4">
            <span className="grid h-14 w-14 place-items-center rounded-full border border-border bg-secondary font-mono text-sm text-foreground">
              CN
            </span>

            <div>
              <h3 className="font-display text-2xl leading-snug text-foreground">
                CryptoNestNews Editorial Desk
              </h3>

              <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.16em] text-muted-foreground">
                Cryptocurrency Reporting &amp; Analysis
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            CryptoNestNews currently publishes coverage under
            its editorial desk. The desk is responsible for
            reporting on cryptocurrency markets, blockchain
            developments, digital assets and emerging technologies.
            Our editorial approach emphasizes explaining relevant
            developments, identifying available sources and
            distinguishing reporting from analysis.
          </p>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Individual reporter biographies and named bylines
            will be published here as they become available.
            Until then, articles attributed to the editorial
            desk are presented under the CryptoNestNews
            editorial identity.
          </p>
        </div>
      </section>

      {/* Editorial coverage */}
      <section
        className="mt-12"
        aria-labelledby="editorial-desks"
      >
        <h2
          id="editorial-desks"
          className="font-display text-2xl text-foreground"
        >
          Our Crypto News Coverage Areas
        </h2>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Our editorial coverage spans different areas of the
          cryptocurrency and blockchain industry. These desks
          describe our subject areas and editorial organization.
        </p>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {desks.map((desk) => (
            <div
              key={desk.role}
              className="rounded-[4px] border border-border bg-card p-5"
            >
              <h3 className="font-display text-xl leading-snug text-foreground">
                {desk.role}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {desk.focus}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Editorial standards */}
      <section
        className="mt-12"
        aria-labelledby="editorial-standards"
      >
        <h2
          id="editorial-standards"
          className="font-display text-2xl text-foreground"
        >
          Our Editorial Standards
        </h2>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Trustworthy cryptocurrency reporting requires
          transparency, clear sourcing and a distinction
          between editorial content and commercial interests.
          These are the principles guiding our editorial approach.
        </p>

        <div className="mt-5 space-y-5">
          {editorialPrinciples.map((principle) => (
            <div
              key={principle.title}
              className="border-b border-border pb-5"
            >
              <h3 className="font-heading text-base font-semibold text-foreground">
                {principle.title}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {principle.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Final section */}
      <section className="mt-12 rounded-[4px] border border-border bg-card p-6 sm:p-8">
        <h2 className="font-display text-2xl text-foreground">
          Explore CryptoNestNews Coverage
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Read our latest cryptocurrency articles, market
          insights, Bitcoin coverage, Ethereum updates and
          blockchain industry reporting.
        </p>

        <a
          href="/articles"
          className="mt-5 inline-flex h-11 items-center rounded-[3px] bg-primary px-5 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground"
        >
          Explore Latest Articles
        </a>
      </section>
    </main>
  );
}
