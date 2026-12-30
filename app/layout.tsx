import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://kaibigbackeats.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "KaiBigBackEats | FIND IT. EAT IT. RATE IT. SHARE IT.",
    template: "%s | KaiBigBackEats",
  },
  description:
    "Discover the best local restaurants, hidden gems, and honest BigBack Scores in Omaha, Nebraska and beyond—powered by Kai and the BigBackers community.",
  keywords: [
    "KaiBigBackEats",
    "BigBackers",
    "BigBack Score",
    "Omaha restaurants",
    "Omaha food discovery",
    "local food reviews",
    "hidden gems",
  ],
  openGraph: {
    title: "KaiBigBackEats | FIND IT. EAT IT. RATE IT. SHARE IT.",
    description:
      "Discover the best local restaurants, hidden gems, and honest BigBack Scores in Omaha, Nebraska and beyond—powered by Kai and the BigBackers community.",
    siteName: "KaiBigBackEats",
    locale: "en_US",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "KaiBigBackEats | FIND IT. EAT IT. RATE IT. SHARE IT.",
    description:
      "FIND IT. EAT IT. RATE IT. SHARE IT. Discover Omaha's best local food spots and BigBack Scores.",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#111111] text-white font-sans">
        {children}
      </body>
    </html>
  );
}
