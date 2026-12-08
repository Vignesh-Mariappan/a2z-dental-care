"use client";
/**
 * STUB (owner: brand). First-visit-per-session preloader (≤ 1.2s), driven by the intro contract
 * in src/components/motion/intro.ts:
 *  - <html data-intro="pending"> is set before paint by the boot script in layout.tsx;
 *    the overlay is visible only then (CSS in globals.css: `[data-preloader]`).
 *  - Play <LogoAssemble>, then call markIntroDone(). Never delay LCP beyond 1.2s.
 */
import { useEffect } from "react";
import { markIntroDone } from "@/components/motion/intro";
import { LogoAssemble } from "@/components/brand/LogoAssemble";

export default function Preloader() {
  useEffect(() => {
    markIntroDone();
  }, []);

  return (
    <div
      data-preloader
      aria-hidden="true"
      className="fixed inset-0 z-[100] items-center justify-center bg-porcelain"
    >
      <LogoAssemble className="h-32 w-auto" />
    </div>
  );
}
