import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import JsonLd from "@/components/JsonLd";
import { SITE_URL as baseUrl, REPO_URL } from "@/lib/utils";
import "./globals.css";

const DESCRIPTION =
  "Apple Human Interface Guidelines skills, an MCP server, and an audit CLI for SwiftUI, UIKit, React, Next.js, Flutter, Compose, HTML, and CSS.";

export const viewport: Viewport = {
  themeColor: "#0f1012",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  metadataBase: new URL(baseUrl),
  title: "HIG Doctor: Apple HIG skills, MCP server, and audit CLI",
  description: DESCRIPTION,
  icons: {
    icon: "/logo.svg",
    apple: "/apple-icon",
  },
  authors: [
    { name: "Raintree Technology", url: "https://raintree.technology" },
  ],
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "HIG Doctor: Apple HIG skills, MCP server, and audit CLI",
    description: DESCRIPTION,
    url: "/",
    type: "website",
    locale: "en_US",
    siteName: "HIG Doctor",
    images: ["/opengraph-image"],
  },
  twitter: {
    card: "summary_large_image",
    site: "@raintree_tech",
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${baseUrl}/#organization`,
      name: "Raintree Technology",
      url: "https://raintree.technology",
      sameAs: [
        "https://github.com/raintree-technology",
        "https://x.com/raintree_tech",
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${baseUrl}/#website`,
      name: "HIG Doctor",
      url: baseUrl,
      publisher: {
        "@id": `${baseUrl}/#organization`,
      },
    },
    {
      "@type": "SoftwareApplication",
      "@id": `${baseUrl}/#software`,
      name: "HIG Doctor",
      description: DESCRIPTION,
      logo: `${baseUrl}/logo.svg`,
      url: baseUrl,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS, Linux, Windows",
      codeRepository: REPO_URL,
      programmingLanguage: ["TypeScript", "Markdown"],
      license: "https://opensource.org/licenses/MIT",
      isAccessibleForFree: true,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
      author: {
        "@id": `${baseUrl}/#organization`,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <JsonLd data={jsonLd} />
      </head>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
