
import type { Metadata, Viewport } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://cryptonestnews.com"),

  title: {
  default: "CryptoNestNews | Cryptocurrency News & Market Updates",
  template: "%s | CryptoNestNews",
},

  description:
    "CryptoNestNews covers cryptocurrency news, Bitcoin and Ethereum developments, crypto market analysis, DeFi, blockchain technology and digital asset regulation.",

  applicationName: "CryptoNestNews",

  openGraph: {
    siteName: "CryptoNestNews",
    type: "website",
    locale: "en_US",
  },

  twitter: {
    card: "summary_large_image",
  },

  alternates: {
    types: {
      "application/rss+xml": [
        {
          url: "/api/rss",
          title: "CryptoNestNews RSS",
        },
      ],
    },
  },

  icons: {
    icon: "https://media.base44.com/images/public/6b1aad2a880de8cfc6158e6e/f21e6860d7e8cf69fa23e12017d3f432_logo.png/v1/fit/w_180,h_180/f21e6860d7e8cf69fa23e12017d3f432_logo.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const themeScript = `(function(){try{var t=localStorage.getItem('cnt-theme');if(t==='light'){document.documentElement.classList.add('light');document.documentElement.style.colorScheme='light';}else{document.documentElement.style.colorScheme='dark';}}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: themeScript,
          }}
        />
      </head>

      <body>
        <div className="flex min-h-screen flex-col bg-background">
          <Header />

          <main className="flex-1">
            {children}
          </main>

          <Footer />
        </div>
      </body>
    </html>
  );
}
