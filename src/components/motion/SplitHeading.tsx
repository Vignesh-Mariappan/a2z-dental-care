"use client";
/**
 * Masked line/word reveal for headings (GSAP SplitText).
 *
 * - The full heading text is in the static HTML and painted immediately (the H1 stays the LCP).
 * - `intro`: for above-the-fold headings (the hero H1). Lines are hidden only while the preloader
 *   overlay covers the page, then revealed when the intro finishes. With no preloader (repeat visit)
 *   the heading is left as painted (no flash).
 * - Otherwise: if the heading starts below the fold it is split and revealed on scroll; if it is
 *   already visible on mount it is left alone.
 * - Reduced motion: never split, never animated.
 * - SplitText `aria: "auto"` keeps the heading readable as one string for screen readers.
 */
import { useRef, type ReactNode, type Ref } from "react";
import { useGsap } from "./gsap";
import { isIntroPending, onIntroDone } from "./intro";
import { prefersReducedMotion } from "./hooks";

type HeadingTag = "h1" | "h2" | "h3" | "p" | "span";

export interface SplitHeadingProps {
  as?: HeadingTag;
  children: ReactNode;
  className?: string;
  id?: string;
  /** Split granularity for the animation. Lines are always masked. */
  by?: "lines" | "words";
  /** Coordinate with the preloader (above-the-fold headings). */
  intro?: boolean;
  /** Seconds. */
  delay?: number;
  stagger?: number;
}

export function SplitHeading({
  as = "h2",
  children,
  className,
  id,
  by = "lines",
  intro = false,
  delay = 0,
  stagger,
}: SplitHeadingProps) {
  const ref = useRef<HTMLElement>(null);

  useGsap(
    ({ gsap, SplitText }) => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;

      const belowFold = el.getBoundingClientRect().top > window.innerHeight;
      const introPending = intro && isIntroPending();
      if (!introPending && !belowFold) return;

      let cleanupIntro = () => {};
      const split = SplitText.create(el, {
        type: by === "words" ? "lines,words" : "lines",
        mask: "lines",
        linesClass: "split-line",
        aria: "auto",
        autoSplit: true,
        onSplit(self) {
          const targets = by === "words" ? self.words : self.lines;
          const vars: gsap.TweenVars = {
            yPercent: 110,
            duration: 1,
            ease: "expo.out",
            stagger: stagger ?? (by === "words" ? 0.04 : 0.1),
            delay,
          };
          if (introPending) {
            // from() renders the hidden state immediately (behind the preloader overlay).
            const tween = gsap.from(targets, { ...vars, paused: true });
            cleanupIntro();
            cleanupIntro = onIntroDone(() => tween.play());
            return tween;
          }
          // Returning the tween lets SplitText resume it at the same progress after a re-split.
          return gsap.from(targets, {
            ...vars,
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          });
        },
      });

      return () => {
        cleanupIntro();
        split.revert();
      };
    },
    [by, intro, delay, stagger],
    ref,
  );

  const Tag = as as "h2";
  return (
    <Tag ref={ref as Ref<HTMLHeadingElement>} id={id} className={className}>
      {children}
    </Tag>
  );
}

export default SplitHeading;
