"use client";
/**
 * Lenis smooth scrolling, driven by GSAP's ticker so ScrollTrigger and Lenis share one RAF.
 * Both libraries are loaded lazily after hydration (not in the initial bundle).
 * Disabled entirely under prefers-reduced-motion (native scroll). Cleaned up on unmount.
 * Get the instance with `useSmoothScroll()` (React) or `window.__lenis` (plain code).
 * Pause it (e.g. while a dialog/sheet is open, or during the preloader) with `lenis?.stop()` /
 * `lenis?.start()`. Add `data-lenis-prevent` to any element that scrolls on its own.
 */
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type Lenis from "lenis";
import { loadGsap } from "./gsap";
import { usePrefersReducedMotion } from "./hooks";

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

const LenisContext = createContext<Lenis | null>(null);

/** The active Lenis instance, or null (reduced motion / not loaded yet). */
export function useSmoothScroll(): Lenis | null {
  return useContext(LenisContext);
}

export function SmoothScroll({ children }: { children: ReactNode }) {
  const reduced = usePrefersReducedMotion();
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    let cleanup = () => {};

    Promise.all([import("lenis"), loadGsap()]).then(
      ([{ default: LenisCtor }, { gsap, ScrollTrigger }]) => {
        if (cancelled) return;
        const instance = new LenisCtor({
          autoRaf: false,
          lerp: 0.1,
          anchors: { offset: -88 }, // sticky-nav height
          allowNestedScroll: true,
        });
        window.__lenis = instance;

        const onScroll = () => ScrollTrigger.update();
        instance.on("scroll", onScroll);
        const tick = (time: number) => instance.raf(time * 1000);
        gsap.ticker.add(tick);
        gsap.ticker.lagSmoothing(0);
        setLenis(instance);

        cleanup = () => {
          gsap.ticker.remove(tick);
          gsap.ticker.lagSmoothing(500, 33);
          instance.off("scroll", onScroll);
          instance.destroy();
          if (window.__lenis === instance) delete window.__lenis;
          setLenis(null);
        };
      },
    );

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [reduced]);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}

export default SmoothScroll;
