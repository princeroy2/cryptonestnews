
import type { Metadata } from "next";
import Link from "next/link";
import Breadcrumbs from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "Crypto Advertising & Sponsorships | CryptoNestNews",
  description:
    "Advertise on CryptoNestNews with crypto news display ads, sponsored content and newsletter sponsorships. Request our media kit and campaign details.",
  alternates: {
    canonical: "https://cryptonestnews.com/advertise",
  },
  openGraph: {
    title: "Crypto Advertising & Sponsorships | CryptoNestNews",
    description:
      "Reach cryptocurrency investors, traders and blockchain professionals through display advertising, sponsored content and newsletter sponsorships.",
    url: "https://cryptonestnews.com/advertise",
    siteName: "CryptoNestNews",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Crypto Advertising & Sponsorships | CryptoNestNews",
    description:
      "Explore crypto news advertising, sponsored content and newsletter sponsorship opportunities with CryptoNestNews.",
  },
};

const placements = [
  {
    label: "Display Advertising",
    placement: "Homepage and category pages",
    body:
      "Promote your cryptocurrency exchange, blockchain project, crypto product or digital asset service through clearly labelled display advertising placements.",
  },
  {
    label: "Sponsored Content",
    placement: "Inside relevant editorial sections",
    body:
      "Share product announcements, company developments and blockchain project updates through clearly identified sponsored content.",
  },
  {
    label: "Newsletter Sponsorship",
    placement: "The weekday crypto briefing",
    body:
      "Put your brand in front of newsletter readers through a dedicated sponsorship placement in our weekday cryptocurrency news briefing.",
  },
];

const audiences = [
  "Cryptocurrency exchanges and trading platforms",
  "Blockchain networks and infrastructure providers",
  "DeFi protocols and Web3 applications",
  "Crypto wallets and custody providers",
  "Digital asset analytics and research platforms",
  "Crypto security and compliance companies",
];

const faqs = [
  {
    question: "How can I advertise on CryptoNestNews?",
    answer:
      "Contact our advertising team at advertise@cryptonestnews.com to discuss your campaign goals, preferred advertising format and schedule. You can also request our media kit for available placements and campaign information.",
  },
  {
    question: "What crypto advertising options are available?",
    answer:
      "CryptoNestNews offers display advertising, sponsored content and newsletter sponsorship opportunities. Availability and campaign arrangements can be discussed directly with our advertising team.",
  },
  {
    question: "How much does crypto advertising cost?",
    answer:
      "Advertising costs depend on the placement, campaign duration and advertising format. Contact our team to request current pricing and available campaign options.",
  },
  {
    question: "Who can advertise on CryptoNestNews?",
    answer:
      "Cryptocurrency exchanges, blockchain companies, DeFi projects, Web3 platforms, crypto wallets, analytics providers and other relevant digital asset businesses can contact us about advertising opportunities.",
  },
  {
    question: "Are sponsored articles labelled?",
    answer:
      "Yes. Sponsored content and paid advertising placements are clearly identified so readers can distinguish commercial content from independent editorial coverage.",
  },
  {
    question: "Can advertisers influence editorial coverage?",
    answer:
      "No. Advertising arrangements do not guarantee independent editorial coverage, favourable reporting or editorial approval. Our editorial decisions remain separate from commercial partnerships.",
  },
];

export default function AdvertisePage() {
  return (
    <main className="mx-auto max-w-[1180px] px-4 py-8 sm:px-6">
      <Breadcrumbs
        items={[
          { label: "Home", href: "/" },
          { label: "Advertise" },
        ]}
      />

      {/* Main heading */}
      <header className="mt-6 max-w-3xl border-b border-border pb-8">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
          Advertising Opportunities
        </p>

        <h1 className="mt-3 font-display text-4xl leading-tight text-foreground sm:text-5xl">
          Crypto Advertising &amp; Sponsorships
        </h1>

        <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
          Advertise on CryptoNestNews and connect your brand with readers
          interested in cryptocurrency, Bitcoin, blockchain technology and
          digital asset markets. We offer crypto news advertising through
          display placements, sponsored content and newsletter sponsorships
          for relevant businesses and blockchain projects.
        </p>

        <a
          href="mailto:advertise@cryptonestnews.com"
          className="mt-6 inline-flex h-11 items-center rounded-[3px] bg-primary px-5 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground"
        >
          Request the media kit
        </a>
      </header>

      {/* Advertising formats */}
      <section
        className="mt-10"
        aria-labelledby="advertising-formats"
      >
        <h2
          id="advertising-formats"
          className="font-display text-2xl text-foreground"
        >
          Crypto Advertising Options
        </h2>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Explore advertising opportunities designed for cryptocurrency
          companies, blockchain businesses and Web3 brands looking to reach
          an audience interested in digital assets.
        </p>

        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {placements.map((p) => (
            <div
              key={p.label}
              className="rounded-[4px] border border-border bg-card p-6"
            >
              <h3 className="font-display text-2xl leading-snug text-foreground">
                {p.label}
              </h3>

              <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-primary">
                {p.placement}
              </p>

              <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {p.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Target advertisers */}
      <section className="mt-12">
        <h2 className="font-display text-2xl text-foreground">
          Who Can Advertise on CryptoNestNews?
        </h2>

        <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Our crypto advertising opportunities are relevant to businesses
          operating across the digital asset ecosystem. Whether you are
          promoting a cryptocurrency platform, launching a blockchain
          product or growing a Web3 business, you can contact our team to
          discuss suitable advertising formats.
        </p>

        <ul className="mt-5 grid gap-3 text-sm leading-relaxed text-muted-foreground sm:grid-cols-2">
          {audiences.map((audience) => (
            <li
              key={audience}
              className="border-l-2 border-primary pl-4"
            >
              {audience}
            </li>
          ))}
        </ul>
      </section>

      {/* Advertiser policy */}
      <section className="mt-12 grid gap-8 lg:grid-cols-[1fr_320px]">
        <div>
          <h2 className="font-heading text-sm font-semibold uppercase tracking-[0.16em] text-foreground">
            Our Advertising Standards
          </h2>

          <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
            We believe effective crypto media advertising should be
            transparent and clearly separated from independent journalism.
            Our advertising arrangements follow these principles:
          </p>

          <ul className="mt-4 space-y-3 text-sm leading-relaxed text-muted-foreground">
            <li>
              Editorial independence: Advertisers cannot purchase
              favourable independent news coverage.
            </li>
            <li>
              Clear disclosure: Paid advertisements and sponsored
              content are identified appropriately.
            </li>
            <li>
              Reader experience: Advertising placements should not
              mislead readers or interfere unnecessarily with content.
            </li>
            <li>
              Transparent reporting: Campaign reporting focuses on
              available performance information, including impressions
              and clicks where measurable.
            </li>
          </ul>

          <a
            href="mailto:advertise@cryptonestnews.com"
            className="mt-6 inline-flex h-11 items-center rounded-[3px] bg-primary px-5 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground"
          >
            Contact Advertising Team
          </a>
        </div>

        <div className="rounded-[4px] border border-border bg-card p-6">
          <h2 className="font-display text-xl text-foreground">
            Start Your Advertising Campaign
          </h2>

          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            Tell us about your company, advertising goals and preferred
            campaign format. Our team can provide information about
            available placements and media kit details.
          </p>

          <a
            href="mailto:advertise@cryptonestnews.com"
            className="mt-5 inline-block text-sm font-semibold text-primary underline underline-offset-4"
          >
            advertise@cryptonestnews.com
          </a>
        </div>
      </section>

      {/* Advertising process */}
      <section className="mt-12">
        <h2 className="font-display text-2xl text-foreground">
          How to Get Started
        </h2>

        <ol className="mt-5 space-y-4 text-sm leading-relaxed text-muted-foreground">
          <li>
            <strong className="text-foreground">
              1. Contact our team.
            </strong>{" "}
            Send your company details, campaign objectives and preferred
            advertising format.
          </li>
          <li>
            <strong className="text-foreground">
              2. Request the media kit.
            </strong>{" "}
            Discuss available placements, campaign specifications and
            current pricing.
          </li>
          <li>
            <strong className="text-foreground">
              3. Confirm your campaign.
            </strong>{" "}
            Agree on the advertising format, creative materials and
            campaign schedule.
          </li>
          <li>
            <strong className="text-foreground">
              4. Review campaign performance.
            </strong>{" "}
            Receive available campaign reporting according to the
            agreed arrangements.
          </li>
        </ol>
      </section>

      {/* FAQs */}
      <section className="mt-12 border-t border-border pt-8">
        <h2 className="font-display text-2xl text-foreground">
          Frequently Asked Questions About Crypto Advertising
        </h2>

        <div className="mt-6 space-y-5">
          {faqs.map((faq) => (
            <div
              key={faq.question}
              className="border-b border-border pb-5"
            >
              <h3 className="font-heading text-base font-semibold text-foreground">
                {faq.question}
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {faq.answer}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="mt-12 rounded-[4px] border border-border bg-card p-6 sm:p-8">
        <h2 className="font-display text-2xl text-foreground">
          Advertise Your Crypto Business With CryptoNestNews
        </h2>

        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
          Explore cryptocurrency advertising, sponsored content and
          newsletter sponsorship opportunities. Contact our team to
          discuss your next campaign.
        </p>

        <a
          href="mailto:advertise@cryptonestnews.com"
          className="mt-5 inline-flex h-11 items-center rounded-[3px] bg-primary px-5 font-heading text-xs font-semibold uppercase tracking-[0.12em] text-primary-foreground"
        >
          Request Advertising Information
        </a>
      </section>
    </main>
  );
}
