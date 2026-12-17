
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";

import AdSlot from "@/components/AdSlot";
import Breadcrumbs from "@/components/Breadcrumbs";
import NewsletterForm from "@/components/NewsletterForm";
import SectionHeading from "@/components/SectionHeading";

const SITE_URL = "https://cryptonestnews.com";
const PAGE_URL = `${SITE_URL}/contact`;

export const metadata: Metadata = {
  title: "Contact CryptoNestNews | Editorial & Advertising",

  description:
    "Contact CryptoNestNews for cryptocurrency news tips, corrections, advertising enquiries and privacy requests. Reach the appropriate editorial or business desk.",

  alternates: {
    canonical: PAGE_URL,
  },

  openGraph: {
    title: "Contact CryptoNestNews | Editorial & Advertising",
    description:
      "Get in touch with CryptoNestNews for crypto news tips, corrections, advertising opportunities and privacy-related requests.",
    url: PAGE_URL,
    siteName: "CryptoNestNews",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Contact CryptoNestNews | Editorial & Advertising",
    description:
      "Contact our editorial, advertising and privacy desks.",
  },

  robots: {
    index: true,
    follow: true,
  },
};

const desks = [
  {
    label: "Editorial desk",
    email: "editorial@cryptonestnews.com",
    contactType: "Editorial enquiries",
    body:
      "Send cryptocurrency news tips, corrections, story suggestions and requests for comment to our editorial desk.",
  },
  {
    label: "Advertising",
    email: "advertise@cryptonestnews.com",
    contactType: "Advertising enquiries",
    body:
      "Contact us about display advertising, sponsored content opportunities and newsletter sponsorship.",
  },
  {
    label: "Privacy",
    email: "privacy@cryptonestnews.com",
    contactType: "Privacy enquiries",
    body:
      "Contact us about personal information, privacy questions, data requests and newsletter subscription removal.",
  },
];

const contactSchema = {
  "@context": "https://schema.org",
  "@type": "ContactPage",
  "@id": `${PAGE_URL}#contact`,
  name: "Contact CryptoNestNews",
  description:
    "Contact CryptoNestNews for editorial, advertising and privacy-related enquiries.",
  url: PAGE_URL,
  mainEntity: {
    "@type": "Organization",
    "@id": `${SITE_URL}/#organization`,
    name: "CryptoNestNews",
    url: SITE_URL,
    contactPoint: desks.map((desk) => ({
      "@type": "ContactPoint",
      contactType: desk.contactType,
      email: desk.email,
      url: PAGE_URL,
    })),
  },
};

export default function ContactPage() {
  const jsonLd = JSON.stringify(contactSchema).replace(
    /</g,
    "\\u003c"
  );

  return (
    <main>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLd,
        }}
      />

      <section className="border-b border-border bg-card/30">
        <div className="mx-auto max-w-[1180px] px-4 py-10 sm:px-6 sm:py-14">
          <Breadcrumbs
            items={[
              { label: "Home", href: "/" },
              { label: "Contact" },
            ]}
          />

          <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_360px] lg:items-end">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
                Contact Us
              </p>

              <h1 className="mt-3 font-display text-4xl leading-[1.05] text-foreground sm:text-5xl">
                Contact CryptoNestNews
              </h1>

              <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                Get in touch with CryptoNestNews for cryptocurrency
                news tips, editorial corrections, advertising
                enquiries and privacy-related requests. Choose
                the appropriate contact desk below so your
                message reaches the right team.
              </p>
            </div>

            <div className="rounded-[4px] border border-border bg-card p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                Contact Information
              </p>

              <ul className="mt-3 space-y-3">
                <li className="border-b border-border/60 pb-3">
                  <span className="block text-sm text-muted-foreground">
                    Editorial enquiries
                  </span>
                  <span className="mt-1 block text-sm text-foreground">
                    News tips and corrections
                  </span>
                </li>

                <li className="border-b border-border/60 pb-3">
                  <span className="block text-sm text-muted-foreground">
                    Commercial enquiries
                  </span>
                  <span className="mt-1 block text-sm text-foreground">
                    Advertising and sponsorship
                  </span>
                </li>

                <li>
                  <span className="block text-sm text-muted-foreground">
                    Privacy enquiries
                  </span>
                  <span className="mt-1 block text-sm text-foreground">
                    Data and privacy requests
                  </span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-[1180px] px-4 py-14 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[1fr_340px]">
          <div>
            <SectionHeading
              title="Contact Our Desks"
              hint="Choose the appropriate inbox for your message."
            />

            <div className="mt-7 grid gap-5 sm:grid-cols-2">
              {desks.map((desk) => (
                <div
                  key={desk.label}
                  className="rounded-[4px] border border-border bg-card p-6"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full border border-border bg-secondary text-primary">
                    <Mail className="h-4 w-4" />
                  </span>

                  <h2 className="mt-4 font-display text-2xl leading-snug text-foreground">
                    {desk.label}
                  </h2>

                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {desk.body}
                  </p>

                  <a
                    href={`mailto:${desk.email}`}
                    className="mt-4 inline-block break-all font-mono text-xs text-primary underline decoration-primary/40 underline-offset-4 transition-opacity hover:opacity-70"
                  >
                    {desk.email}
                  </a>
                </div>
              ))}

              <div className="rounded-[4px] border border-primary/25 bg-primary/5 p-6">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                  Submit a Correction
                </p>

                <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                  If you believe an article contains an error,
                  include its headline, the specific passage
                  and a reliable source supporting the
                  correction.
                </p>

                <Link
                  href="/editorial-policy"
                  className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground transition-colors hover:text-primary"
                >
                  Editorial Policy
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </div>

            <div className="mt-10 rounded-[4px] border border-border bg-card/50 p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Important Information
              </p>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                CryptoNestNews provides cryptocurrency news
                and informational coverage. We do not provide
                personalized investment advice, guaranteed
                price predictions or individual trade
                recommendations. We cannot recover funds
                lost through scams, compromised wallets or
                failed cryptocurrency platforms.
              </p>
            </div>
          </div>

          <aside className="space-y-9">
            <AdSlot height="h-64" label="Advertisement" />

            <div className="rounded-[4px] border border-border bg-card p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                Who We Are
              </p>

              <h2 className="mt-2 font-display text-xl leading-snug text-foreground">
                Independent Crypto News Coverage
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Learn about CryptoNestNews, our editorial
                team, coverage areas and approach to
                cryptocurrency reporting.
              </p>

              <Link
                href="/about"
                className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground transition-colors hover:text-primary"
              >
                About Us
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <div className="rounded-[4px] border border-border bg-card p-5">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-primary">
                Our Authors
              </p>

              <h2 className="mt-2 font-display text-xl leading-snug text-foreground">
                Meet the Editorial Team
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Discover the editorial desk responsible
                for cryptocurrency reporting and analysis
                at CryptoNestNews.
              </p>

              <Link
                href="/authors"
                className="mt-3 inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-foreground transition-colors hover:text-primary"
              >
                Meet Our Authors
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            <AdSlot height="h-64" label="Advertisement" />
          </aside>
        </div>
      </section>

      <section className="border-b border-border bg-primary/10">
        <div className="mx-auto grid max-w-[1180px] items-center gap-8 px-4 py-14 sm:px-6 lg:grid-cols-[1fr_420px]">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-primary">
              The CryptoNestNews Briefing
            </p>

            <h2 className="mt-3 font-display text-3xl leading-tight text-foreground sm:text-4xl">
              One email. What moved, why it moved, what to watch next.
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground">
              Get a concise weekday briefing covering
              cryptocurrency markets, digital assets and
              important blockchain developments.
            </p>
          </div>

          <NewsletterForm variant="band" />
        </div>
      </section>
    </main>
  );
}
