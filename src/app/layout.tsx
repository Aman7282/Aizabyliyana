import type { Metadata, Viewport } from "next";
import { headers } from "next/headers";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});
const jost = Jost({ subsets: ["latin"], weight: ["300", "400", "500"], variable: "--font-jost", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  verification: { google: "HCWGsYOpqVDdBN1HTIOpnQSQP8YaRXl06T4um4umsR0" },
  title: { default: `${site.name} | ${site.tagline}`, template: `%s | ${site.name}` },
  description: site.description,
  applicationName: site.name,
  keywords: [
    "Pakistani clothes UK",
    "luxury Pakistani formals",
    "Pakistani designer dresses Manchester",
    "festive wear UK",
    "Eid outfits UK",
    "wedding guest Pakistani dress",
    "Aiza by Liyaana",
  ],
  openGraph: { type: "website", siteName: site.name, locale: "en_GB", images: ["/images/aiza-social.png"] },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/images/aiza-icon.svg", apple: "/images/aiza-icon.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = { themeColor: "#141414", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  // Reading headers opts every page into dynamic rendering so the per-request CSP nonce is applied
  await headers();
  return (
    <html lang="en-GB" className={`${cormorant.variable} ${jost.variable}`}>
      <body>{children}</body>
    </html>
  );
}
