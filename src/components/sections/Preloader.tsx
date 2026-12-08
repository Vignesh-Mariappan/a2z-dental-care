"use client";
/**
 * First-visit-per-session preloader (owner: brand). Contract: src/components/motion/intro.ts.
 *  - The boot script in layout.tsx sets <html data-intro="pending"> before paint (first visit of
 *    the session, motion allowed). globals.css shows `[data-preloader]` only while pending.
 *  - The logo assembly + overlay fade are pure CSS and start at first paint, so nothing waits for
 *    hydration: assembly ≈ 0.75s, fade 0.2s, done < 1s (budget 1.2s; boot failsafe 1.4s).
 *  - JS waits for those animations to finish (or the 1.2s budget, whichever is first), then calls
 *    markIntroDone(). If hydration happens after they finished, it completes immediately.
 *  - Reduced motion: the boot script never sets "pending", so this overlay never shows.
 */
import { useEffect, useRef } from "react";
import { isIntroPending, markIntroDone } from "@/components/motion/intro";
import { LOGO_ASSEMBLE_MS, LogoAssemble } from "@/components/brand/LogoAssemble";

const FADE_MS = 200;
const BUDGET_MS = 1200;

const CSS = `
@keyframes a2z-pre-out{to{opacity:0;visibility:hidden}}
html[data-intro=pending] [data-preloader]{animation:a2z-pre-out ${FADE_MS}ms ease-in ${LOGO_ASSEMBLE_MS}ms forwards}
`;

export default function Preloader() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !isIntroPending()) return;
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      markIntroDone();
    };
    // Never hold the page beyond the budget, measured from navigation start.
    const timer = window.setTimeout(finish, Math.max(0, BUDGET_MS - performance.now()));
    if (typeof el.getAnimations === "function") {
      Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished)).then(finish);
    }
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div
      ref={ref}
      data-preloader
      aria-hidden="true"
      className="fixed inset-0 z-[100] items-center justify-center bg-porcelain"
    >
      <style href="a2z-preloader" precedence="default">
        {CSS}
      </style>
      <div aria-hidden="true" className="absolute inset-0 bg-aurora opacity-60" />
      <LogoAssemble className="relative h-32 sm:h-40" />
    </div>
  );
}
