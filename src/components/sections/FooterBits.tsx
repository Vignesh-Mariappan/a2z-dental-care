"use client";
/** Small client islands for the footer: current-year text and the parallax outlined wordmark. */
import { useRef, useSyncExternalStore } from "react";
import { footer } from "@/content/site";
import { useGsap } from "@/components/motion/gsap";
import { prefersReducedMotion } from "@/components/motion/hooks";

/** Build-time year: used for the static HTML and the hydration pass. */
const BUILD_YEAR = new Date().getFullYear();
const OUTLINE = [
  [1.5, 0],
  [-1.5, 0],
  [0, 1.5],
  [0, -1.5],
  [1.1, 1.1],
  [-1.1, 1.1],
  [1.1, -1.1],
  [-1.1, -1.1],
]
  .map(([x, y]) => `${x}px ${y}px 0 rgb(93 182 232 / 0.5)`)
  .join(", ");
const subscribeNever = () => () => {};

/** "© {year} A2Z Dental Care": year is the visitor's current year after mount (no hydration warning). */
export function FooterCopyright() {
  const year = useSyncExternalStore(
    subscribeNever,
    () => new Date().getFullYear(),
    () => BUILD_YEAR,
  );
  return (
    <p>
      © {year} {footer.copyrightName}
    </p>
  );
}

/** Large outlined wordmark with a scroll-linked parallax (static under reduced motion). */
export function FooterWordmark() {
  const wrap = useRef<HTMLDivElement>(null);
  const text = useRef<HTMLParagraphElement>(null);

  useGsap(
    ({ gsap }) => {
      const el = text.current;
      if (!el || prefersReducedMotion()) return;
      gsap.fromTo(
        el,
        { yPercent: 35 },
        {
          yPercent: 0,
          ease: "none",
          scrollTrigger: {
            trigger: wrap.current,
            start: "top bottom",
            end: "bottom bottom",
            scrub: true,
          },
        },
      );
    },
    [],
    wrap,
  );

  return (
    <div
      ref={wrap}
      aria-hidden="true"
      className="@container pointer-events-none mt-10 overflow-hidden select-none"
    >
      <p
        ref={text}
        className="text-center font-display text-[clamp(1.25rem,10cqi,9rem)] leading-[0.9] font-extrabold tracking-tight whitespace-nowrap"
        // Sized in container units: the ~9.5em-wide wordmark fills ~95% of the container at any width.
        // Outline = 8-way text-shadow behind a background-coloured fill. (-webkit-text-stroke would
        // also trace the overlapping contours inside the variable font's glyphs.)
        style={{ color: "var(--color-ink)", textShadow: OUTLINE }}
      >
        {footer.wordmark}
      </p>
    </div>
  );
}
