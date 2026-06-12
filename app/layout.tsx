import type { Metadata, Viewport } from "next";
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

const siteUrl = "https://25luxury.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Luxury Car Rental | Erzurum Araç Kiralama",
    template: "%s | Luxury Car Rental",
  },
  description:
    "Erzurum'da günlük, haftalık ve aylık araç kiralama. Bakımlı, sigortalı ve konforlu araç seçenekleriyle Luxury Car Rental.",
  keywords: [
    "Luxury Car Rental",
    "25 Luxury",
    "Erzurum araç kiralama",
    "Erzurum rent a car",
    "günlük araç kiralama",
    "haftalık araç kiralama",
    "aylık araç kiralama",
    "oto kiralama",
  ],
  authors: [{ name: "Luxury Car Rental" }],
  creator: "Luxury Car Rental",
  publisher: "Luxury Car Rental",
  applicationName: "Luxury Car Rental",
  alternates: {
    canonical: siteUrl,
  },
  icons: {
    icon: [
      { url: "/logo.png", type: "image/png" },
      { url: "/favicon.ico" },
    ],
    shortcut: "/logo.png",
    apple: "/logo.png",
  },
  openGraph: {
    title: "Luxury Car Rental | Erzurum Araç Kiralama",
    description:
      "Erzurum'da günlük, haftalık ve aylık araç kiralama. Bakımlı, sigortalı ve konforlu araç seçenekleri.",
    url: siteUrl,
    siteName: "Luxury Car Rental",
    locale: "tr_TR",
    type: "website",
    images: [
      {
        url: "/logo.png",
        width: 512,
        height: 512,
        alt: "Luxury Car Rental Logo",
      },
    ],
  },
  twitter: {
    card: "summary",
    title: "Luxury Car Rental | Erzurum Araç Kiralama",
    description:
      "Erzurum'da günlük, haftalık ve aylık araç kiralama. Bakımlı, sigortalı ve konforlu araç seçenekleri.",
    images: ["/logo.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#0b111b",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#0b111b]">{children}</body>
    </html>
  );
}
