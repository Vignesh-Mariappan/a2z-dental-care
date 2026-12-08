"use client";
/**
 * ScrollAnimationEnhancer: Wraps section content to add staggered scroll animations.
 * Automatically animates direct children, or elements matching a selector.
 */
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollAnimationEnhancerProps {
  children: React.ReactNode;
  className?: string;
  selector?: string;
  stagger?: number;
  duration?: number;
  delay?: number;
  fromY?: number;
  fromOpacity?: number;
  ease?: string;
  triggerStart?: string;
  triggerEnd?: string;
  animateOnce?: boolean;
}

export function ScrollAnimationEnhancer({
  children,
  className = "",
  selector = "[data-scroll-animate]",
  stagger = 0.1,
  duration = 0.7,
  delay = 0,
  fromY = 50,
  fromOpacity = 0,
  ease = "back.out(1.3)",
  triggerStart = "top 80%",
  triggerEnd = "top 50%",
  animateOnce = false,
}: ScrollAnimationEnhancerProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const items = containerRef.current.querySelectorAll(selector);
    if (items.length === 0) return;

    const ctx = gsap.context(() => {
      const animation = gsap.fromTo(
        items,
        {
          y: fromY,
          opacity: fromOpacity,
        },
        {
          y: 0,
          opacity: 1,
          duration,
          delay,
          stagger,
          ease,
          scrollTrigger: {
            trigger: containerRef.current!,
            start: triggerStart,
            end: triggerEnd,
            once: animateOnce,
          },
        }
      );

      return animation;
    }, containerRef);

    return () => ctx.revert();
  }, [
    selector,
    stagger,
    duration,
    delay,
    fromY,
    fromOpacity,
    ease,
    triggerStart,
    triggerEnd,
    animateOnce,
  ]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export default ScrollAnimationEnhancer;
