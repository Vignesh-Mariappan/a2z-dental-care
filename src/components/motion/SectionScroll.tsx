"use client";
/**
 * SectionScroll: Applies buttery smooth scroll animations to section elements.
 * Automatically animates direct child elements that have [data-animate] attribute.
 */
import { useEffect, useRef, type ReactNode } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface SectionScrollProps {
  children: ReactNode;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
  animateChildren?: boolean;
  stagger?: number;
  duration?: number;
  fromY?: number;
  fromOpacity?: number;
  ease?: string;
  triggerStart?: string;
  triggerEnd?: string;
}

export function SectionScroll({
  children,
  className = "",
  as: Tag = "div" as keyof React.JSX.IntrinsicElements,
  animateChildren = true,
  stagger = 0.08,
  duration = 0.7,
  fromY = 40,
  fromOpacity = 0,
  ease = "back.out(1.2)",
  triggerStart = "top 85%",
  triggerEnd = "top 55%",
}: SectionScrollProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!ref.current) return;

    const selector = animateChildren ? "[data-animate]" : "[data-scroll-animate]";
    const items = ref.current.querySelectorAll(selector);

    if (items.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        {
          y: fromY,
          opacity: fromOpacity,
        },
        {
          y: 0,
          opacity: 1,
          duration,
          stagger,
          ease,
          scrollTrigger: {
            trigger: ref.current!,
            start: triggerStart,
            end: triggerEnd,
          },
        }
      );
    }, ref);

    return () => ctx.revert();
  }, [animateChildren, stagger, duration, fromY, fromOpacity, ease, triggerStart, triggerEnd]);

  const tagProps = { ref, className };
  // @ts-expect-error - dynamic tag type
  return <Tag {...tagProps}>{children}</Tag>;
}

export default SectionScroll;
