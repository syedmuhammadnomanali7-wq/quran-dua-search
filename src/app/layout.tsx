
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

export const metadata: Metadata = {
  title: {
    default: "Quran & Dua | Your Islamic Companion",
    template: "%s | Quran & Dua",
  },

  description:
    "Explore the Holy Quran, read authentic Islamic Duas, discover Quranic supplications, daily Azkar and Hadith references in one place.",

  applicationName: "Quran & Dua",

  keywords: [
    "Quran",
    "Islamic Duas",
    "Daily Azkar",
    "Quran Translation",
    "Masnoon Duas",
    "Hadith",
    "Islamic Companion",
  ],

  authors: [{ name: "Quran & Dua" }],

  openGraph: {
    title: "Quran & Dua | Your Islamic Companion",
    description:
      "Explore the Holy Quran, authentic Duas and daily Islamic supplications.",
    siteName: "Quran & Dua",
    type: "website",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
