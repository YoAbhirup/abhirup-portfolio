import type { Metadata } from "next";
import localFont from "next/font/local";
import { site } from "@/lib/content";
import "./globals.css";

// Kept in the project, as downloading them from Google fails on some networks.
const geistSans = localFont({
  src: "./fonts/Geist-latin.woff2",
  variable: "--font-geist-sans",
  weight: "100 900",
});

const geistMono = localFont({
  src: "./fonts/GeistMono-latin.woff2",
  variable: "--font-geist-mono",
  weight: "100 900",
});

const anton = localFont({
  src: "./fonts/Anton-latin.woff2",
  variable: "--font-anton",
  weight: "400",
});

// Only for the company name: a free font close to the rounded one Schneider Electric uses.
const nunito = localFont({
  src: "./fonts/Nunito-latin.woff2",
  variable: "--font-nunito",
  weight: "800",
});

export const metadata: Metadata = {
  title: `${site.name} — ${site.role}`,
  description: `Portfolio of ${site.name}, ${site.role}. Building web, desktop and machine learning projects.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${anton.variable} ${nunito.variable} antialiased`}>
      <body className="font-sans">{children}</body>
    </html>
  );
}
