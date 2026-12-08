"use client";
import { useSyncExternalStore } from "react";

function mediaStore(query: string) {
  return {
    subscribe(cb: () => void) {
      const mql = window.matchMedia(query);
      mql.addEventListener("change", cb);
      return () => mql.removeEventListener("change", cb);
    },
    get: () => window.matchMedia(query).matches,
  };
}

const reduced = mediaStore("(prefers-reduced-motion: reduce)");
const finePointer = mediaStore("(hover: hover) and (pointer: fine)");

/**
 * true when the user prefers reduced motion. Server snapshot is `true` so nothing
 * animates before hydration; animations are started from effects only.
 */
export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(reduced.subscribe, reduced.get, () => true);
}

/** true on mouse/trackpad devices (custom cursor, magnetic, tilt). false on touch and on the server. */
export function useFinePointer(): boolean {
  return useSyncExternalStore(finePointer.subscribe, finePointer.get, () => false);
}

/** Generic media query hook (false on the server). */
export function useMediaQuery(query: string): boolean {
  const store = mediaStore(query);
  return useSyncExternalStore(store.subscribe, store.get, () => false);
}

/** Non-hook helper for effects / event handlers. */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && reduced.get();
}

/** Low-power heuristic used to skip 3D / heavy motion (PROMPT.md › Hero). */
export function isLowPowerDevice(): boolean {
  if (typeof navigator === "undefined") return true;
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  return (
    (navigator.hardwareConcurrency ?? 2) <= 4 ||
    nav.connection?.saveData === true ||
    (nav.deviceMemory !== undefined && nav.deviceMemory <= 4)
  );
}
