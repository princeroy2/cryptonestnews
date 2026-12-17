
import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { legal } from "@/lib/legal";

const SITE_URL = "https://cryptonestnews.com";
const PAGE_URL = `${SITE_URL}/disclaimer`;

const page = legal["disclaimer"];

const seoTitle = "Cryptocurrency Disclaimer ";

const seoDescription =
  "Read the CryptoNestNews cryptocurrency disclaimer. Understand the risks of digital assets and why our news, analysis and information are not investment advice.";

export const metadata: Metadata = {
  title: seoTitle,

  description: seoDescription,

  alternates: {
    canonical: PAGE_URL,
  },

  openGraph: {
    title: seoTitle,
    description: seoDescription,
    url: PAGE_URL,
    siteName: "CryptoNestNews",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: seoTitle,
    description: seoDescription,
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function Page() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${PAGE_URL}#webpage`,
    name: seoTitle,
    description: seoDescription,
    url: PAGE_URL,
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "CryptoNestNews",
      url: SITE_URL,
    },
    publisher: {
      "@type": "Organization",
      "@id": `${SITE_URL}/#organization`,
      name: "CryptoNestNews",
      url: SITE_URL,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <LegalPage page={page} />
    </>
  );
}
