"use client";
/**
 * About section motion (owner: sections-a). Wraps server-rendered children and, after hydration:
 *  - `[data-about-words]`: words darken (AA-safe muted → ink colour tween, no opacity dim) as the paragraph scrolls through (scrubbed)
 *  - `[data-about-parallax]`: subtle vertical parallax on the photo
 * Everything is fully visible in the static HTML. Reduced motion: nothing runs.
 */
import { useRef, type ReactNode } from "react";
import { useGsap } from "@/components/motion/gsap";
import { prefersReducedMotion } from "@/components/motion/hooks";

export function AboutMotion({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGsap(
    ({ gsap, SplitText }) => {
      if (prefersReducedMotion()) return;
      const root = ref.current;
      if (!root) return;

      const splits: { revert: () => void }[] = [];
      root.querySelectorAll<HTMLElement>("[data-about-words]").forEach((p) => {
        const split = SplitText.create(p, { type: "words", aria: "none" });
        splits.push(split);
        gsap.fromTo(
          split.words,
          { color: "#5b6676" },
          {
            color: "#1a2436",
            ease: "none",
            stagger: 0.12,
            scrollTrigger: { trigger: p, start: "top 88%", end: "bottom 58%", scrub: true },
          },
        );
      });

      const media = window.matchMedia("(min-width: 768px)");
      root.querySelectorAll<HTMLElement>("[data-about-parallax]").forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -7 },
          {
            yPercent: 7,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement,
              start: "top bottom",
              end: "bottom top",
              scrub: media.matches ? 0.6 : true,
            },
          },
        );
      });

      return () => splits.forEach((s) => s.revert());
    },
    [],
    ref,
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

export default AboutMotion;
