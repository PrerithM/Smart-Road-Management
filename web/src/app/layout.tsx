import type { Metadata, Viewport } from "next";
import { Manrope, DM_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const dmMono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://smartroadmanagement.prerith.dev";

export const viewport: Viewport = {
  themeColor: "#0B1F3A",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Smart Road Management — Community Road Reporting & City Operations",
    template: "%s | Smart Road Management",
  },
  description:
    "Upload a road photo, pin the pothole, get an instant AI PSI severity grade, and track municipal repairs live.",
  applicationName: "Smart Road Management",
  keywords: [
    "Smart Road Management",
    "pothole tracker",
    "road reporting",
    "civic reporting",
    "pothole severity index",
    "Bengaluru roads",
    "municipal road repair",
  ],
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: "Smart Road Management",
    title: "Smart Road Management — Community Road Reporting & City Operations",
    description:
      "Upload a road photo, pin the pothole, get an instant AI PSI severity grade, and track municipal repairs live.",
    images: [
      {
        url: "/assets/pothole-product-shot.png",
        width: 1200,
        height: 630,
        alt: "Smart Road Management civic road reporting and live operations map",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Smart Road Management — Community Road Reporting & City Operations",
    description:
      "Upload a road photo, pin the pothole, get an instant AI PSI severity grade, and track municipal repairs live.",
    images: ["/assets/pothole-product-shot.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48.png", sizes: "48x48", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
  },
  manifest: "/site.webmanifest",
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Smart Road Management",
  url: siteUrl,
  description:
    "Community road reporting and city operations platform with AI Pothole Severity Index (PSI) grading and live repair tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${dmMono.variable} ${plusJakarta.variable}`}
    >
      <body className="min-h-screen antialiased selection:bg-[#1468d7] selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
