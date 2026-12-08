"use client";
/**
 * Scroll-into-view reveal (fade + rise) using the Web Animations API, with no GSAP cost.
 *
 * Contract: content is VISIBLE in the static HTML. On mount, only elements that are still
 * below the fold are hidden, then revealed as they enter the viewport. Anything already on
 * screen is left untouched (no flash, no LCP delay). Reduced motion → nothing is hidden or animated.
 *
 *   <Reveal as="ul" stagger={0.08}>   // animates each direct child in turn
 *   <Reveal delay={0.1} y={32}>       // animates the wrapper itself
 */
import { useEffect, useRef, type HTMLAttributes, type ReactNode, type Ref } from "react";
import { prefersReducedMotion } from "./hooks";

type RevealTag =
  | "div"
  | "section"
  | "article"
  | "header"
  | "footer"
  | "ul"
  | "ol"
  | "li"
  | "p"
  | "span"
  | "figure"
  | "aside";

export interface RevealProps extends HTMLAttributes<HTMLElement> {
  as?: RevealTag;
  children: ReactNode;
  /** Seconds. */
  delay?: number;
  /** Seconds. */
  duration?: number;
  /** Start offset in px (rise distance). */
  y?: number;
  /** Seconds between direct children. 0 = animate the wrapper as one block. */
  stagger?: number;
  /** IntersectionObserver threshold-ish: how far into the viewport before revealing. */
  rootMargin?: string;
}

const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";

export function Reveal({
  as = "div",
  children,
  delay = 0,
  duration = 0.8,
  y = 24,
  stagger = 0,
  rootMargin = "0px 0px -12% 0px",
  ...rest
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;

    // Already visible on mount → leave it alone.
    if (el.getBoundingClientRect().top < window.innerHeight) return;

    const targets = (stagger > 0 ? Array.from(el.children) : [el]) as HTMLElement[];
    for (const t of targets) {
      t.style.opacity = "0";
      t.style.transform = `translate3d(0, ${y}px, 0)`;
    }

    const restore = () => {
      for (const t of targets) {
        t.style.opacity = "";
        t.style.transform = "";
      }
    };

    const animations: Animation[] = [];
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        targets.forEach((t, i) => {
          const a = t.animate(
            [
              { opacity: 0, transform: `translate3d(0, ${y}px, 0)` },
              { opacity: 1, transform: "translate3d(0, 0, 0)" },
            ],
            {
              duration: duration * 1000,
              delay: (delay + i * stagger) * 1000,
              easing: EASE,
              fill: "both",
            },
          );
          animations.push(a);
          a.onfinish = () => {
            t.style.opacity = "";
            t.style.transform = "";
            a.cancel();
          };
        });
      },
      { rootMargin },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      animations.forEach((a) => a.cancel());
      restore();
    };
  }, [delay, duration, y, stagger, rootMargin]);

  // Render as a polymorphic tag; typed as "div" for the ref (all RevealTags are HTMLElements).
  const Tag = as as "div";
  return (
    <Tag ref={ref as Ref<HTMLDivElement>} {...rest}>
      {children}
    </Tag>
  );
}

export default Reveal;
