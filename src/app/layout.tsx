import { Inter, Montserrat } from "next/font/google";
import type { ReactNode } from "react";
import "@/styles/globals.css";

import { siteMetadata, siteViewport } from "@/lib/seo";
import { nav, seo } from "@/content/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { SmoothScroll } from "@/components/motion/SmoothScroll";
import { ScrollProgress } from "@/components/motion/ScrollProgress";
import { Cursor } from "@/components/motion/Cursor";
import { INTRO_BOOT_SCRIPT } from "@/components/motion/intro";
import Preloader from "@/components/sections/Preloader";

// Self-hosted at build time by next/font (no runtime request to Google), with metric-matched
// fallbacks so swapping fonts causes no layout shift.
const montserrat = Montserrat({
  subsets: ["latin"],
  variable: "--font-montserrat",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata = siteMetadata;
export const viewport = siteViewport;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang={seo.htmlLang}
      className={`${montserrat.variable} ${inter.variable}`}
      // The boot script sets data-intro / data-cursor on <html> before React hydrates.
      suppressHydrationWarning
    >
      {/* No React-rendered nodes in <head>: hosts that inject markup there (Netlify adds a "\n<!-- … -->"
          after <meta charset>) would break hydration (React #418). First in <body> still runs before paint. */}
      <body className="min-h-dvh overflow-x-clip">
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOT_SCRIPT }} />
        <JsonLd />
        <a
          href="#main"
          className="sr-only z-[110] rounded-full bg-primary px-5 py-3 font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-4 focus:left-4"
        >
          {nav.skipLink}
        </a>
        <Preloader />
        <ScrollProgress />
        {/* No global Motion provider: Motion lives only in lazy islands (see motion/MotionRoot). */}
        <SmoothScroll>{children}</SmoothScroll>
        <Cursor />
      </body>
    </html>
  );
}
