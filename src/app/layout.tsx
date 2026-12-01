import { ViewTransition } from "react";
import type { Metadata } from "next";
import { Bodoni_Moda, Fraunces, Schibsted_Grotesk } from "next/font/google";
import { PageCounter } from "@/components/PageCounter";
import { Providers } from "@/components/Providers";
import { WebNav } from "@/components/WebNav";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

/* House Velvet display face: the big page titles and the wordmark. */
const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  axes: ["opsz"],
});

/* Title face: show titles, section heads and the 22px titles. Its optical
   size follows the font size, so it stays solid at 20-26px where Bodoni's
   hairlines vanish (chosen by Charlie, 2026-11-28). Bodoni stays on the big
   page titles. */
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://matinee.nyc"),
  title: { default: "Matinee", template: "%s — Matinee" },
  description: "The live board for Broadway rush, lotteries, and cheap seats",
  openGraph: {
    siteName: "Matinee",
    type: "website",
    title: "Matinee",
    description: "The live board for Broadway rush, lotteries, and cheap seats",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${schibsted.variable} ${bodoni.variable} ${fraunces.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Providers>
          <WebNav />
          {/* The layout follows the screen (DESIGN.md §10): below 768px the
              phone layout fills the width; from 768px pages set their own
              width. ViewTransition: every navigation crossfades the page
              shell; named posters morph above it (globals.css). */}
          <ViewTransition default="page-cross">
            <div className="relative min-h-dvh">
              {children}
            </div>
          </ViewTransition>
        </Providers>
        <PageCounter />
      </body>
    </html>
  );
}
