"use client";
/**
 * Lazy GSAP entry point: keeps gsap + ScrollTrigger + SplitText (~45 KB gz) OUT of the initial
 * bundle (PROMPT.md budget: initial JS ≤ 180 KB gz). They load once, after hydration, and are shared.
 *
 * NEVER `import { gsap } from "gsap"` statically in a component. Use:
 *
 *   const ref = useRef<HTMLDivElement>(null);
 *   useGsap(({ gsap, ScrollTrigger }) => {
 *     if (prefersReducedMotion()) return;          // reduced-motion path
 *     gsap.to(".card", { ... });                    // selectors are scoped to ref
 *     return () => {};                              // optional extra cleanup
 *   }, [], ref);
 *
 * Everything created inside the callback lives in a gsap.context() that is reverted on unmount
 * or when deps change. Type-only imports are fine anywhere: `import type { gsap } from "gsap"`.
 */
import { useEffect, type DependencyList, type RefObject } from "react";
import type { gsap as GsapCore } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import type { SplitText as SplitTextType } from "gsap/SplitText";

export interface GsapBundle {
  gsap: typeof GsapCore;
  ScrollTrigger: typeof ScrollTriggerType;
  SplitText: typeof SplitTextType;
}

let bundle: Promise<GsapBundle> | null = null;

export function loadGsap(): Promise<GsapBundle> {
  bundle ??= Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger"),
    import("gsap/SplitText"),
  ]).then(([{ gsap }, { ScrollTrigger }, { SplitText }]) => {
    gsap.registerPlugin(ScrollTrigger, SplitText);
    return { gsap, ScrollTrigger, SplitText };
  });
  return bundle;
}

/**
 * Run GSAP code after the lazy bundle loads, inside a gsap.context scoped to `scope`.
 * Reverted (tweens, ScrollTriggers, SplitText) on unmount / deps change.
 */
export function useGsap(
  setup: (lib: GsapBundle) => void | (() => void),
  deps: DependencyList = [],
  scope?: RefObject<Element | null>,
): void {
  useEffect(() => {
    let cancelled = false;
    let ctx: gsap.Context | undefined;
    loadGsap().then((lib) => {
      if (cancelled) return;
      ctx = lib.gsap.context(() => setup(lib), scope?.current ?? undefined);
    });
    return () => {
      cancelled = true;
      ctx?.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- deps are forwarded by the caller
  }, deps);
}
