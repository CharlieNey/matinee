import { ViewTransition } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Bodoni_Moda, Fraunces, Schibsted_Grotesk } from "next/font/google";
import { LayoutToggle } from "@/components/LayoutToggle";
import { PageCounter } from "@/components/PageCounter";
import { PosterOptionProvider } from "@/components/PosterOptionProvider";
import { Providers } from "@/components/Providers";
import { WebNav } from "@/components/WebNav";
import {
  parsePosterOption,
  POSTER_OPTION_COOKIE,
  POSTER_OPTION_SCRIPT,
} from "@/lib/posterOption";
import "./globals.css";

const schibsted = Schibsted_Grotesk({
  variable: "--font-schibsted",
  subsets: ["latin"],
});

/* House Velvet display face (web mode only — see globals.css §12 rules). */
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

/**
 * Stamps html[data-layout] before first paint so mode styling never flashes:
 * the visitor's saved choice on desktop; phone below the switch's breakpoint.
 * Resizing preserves the saved preference so widening restores their choice.
 */
const LAYOUT_MODE_SCRIPT = `(function(){
  var desktop = matchMedia("(min-width:1024px)");
  function applyLayout() {
    var mode = "mobile";
    try {
      var preferred = localStorage.getItem("matinee-layout-v1") || localStorage.getItem("theatr-layout-v1");
      if (desktop.matches) mode = preferred === "mobile" ? "mobile" : "web";
    } catch (e) {}
    document.documentElement.setAttribute("data-layout", mode);
  }
  applyLayout();
  desktop.addEventListener("change", applyLayout);
})()`;

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  // Poster comparison (branch posters-2 only): the cookie makes every page
  // render per request, which is fine for a branch that never ships.
  const posterOption = parsePosterOption(
    (await cookies()).get(POSTER_OPTION_COOKIE)?.value,
  );
  return (
    // suppressHydrationWarning: the pre-paint script stamps data-layout on
    // html before React hydrates, which React would otherwise flag.
    <html
      lang="en"
      className={`${schibsted.variable} ${bodoni.variable} ${fraunces.variable} h-full antialiased`}
      data-poster={posterOption}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <script dangerouslySetInnerHTML={{ __html: LAYOUT_MODE_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: POSTER_OPTION_SCRIPT }} />
        <Providers>
          <PosterOptionProvider option={posterOption}>
            <WebNav />
            {/* Mobile mode: single centered phone column, hairline edges on
                desktop. Web mode: pages set their own width (DESIGN.md §10).
                ViewTransition: every navigation crossfades the page shell;
                named posters morph above it (globals.css). */}
            <ViewTransition default="page-cross">
              <div className="relative mx-auto min-h-dvh max-w-[430px] sm:border-x sm:border-line web:max-w-none web:border-x-0">
                {children}
              </div>
            </ViewTransition>
            <LayoutToggle />
          </PosterOptionProvider>
        </Providers>
        <PageCounter />
      </body>
    </html>
  );
}
