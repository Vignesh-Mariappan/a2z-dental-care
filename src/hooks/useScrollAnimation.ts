"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollAnimationOptions {
  duration?: number;
  delay?: number;
  stagger?: number;
  fromY?: number;
  fromOpacity?: number;
  ease?: string;
  triggerStart?: string;
  triggerEnd?: string;
  scrub?: boolean | number;
  markers?: boolean;
}

const defaultOptions: Required<ScrollAnimationOptions> = {
  duration: 0.8,
  delay: 0,
  stagger: 0.1,
  fromY: 60,
  fromOpacity: 0,
  ease: "back.out",
  triggerStart: "top 85%",
  triggerEnd: "top 50%",
  scrub: false,
  markers: false,
};

/**
 * Hook to add scroll-triggered animations to elements using GSAP ScrollTrigger.
 * Automatically cleans up on unmount.
 */
export function useScrollAnimation(
  options: ScrollAnimationOptions = {}
) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const opts = { ...defaultOptions, ...options };
    const children = containerRef.current.querySelectorAll("[data-scroll-animate]");

    if (children.length === 0) return;

    // Create GSAP context for cleanup
    const ctx = gsap.context(() => {
      gsap.fromTo(
        children,
        {
          y: opts.fromY,
          opacity: opts.fromOpacity,
        },
        {
          y: 0,
          opacity: 1,
          duration: opts.duration,
          delay: opts.delay,
          stagger: opts.stagger,
          ease: opts.ease,
          scrollTrigger: {
            trigger: containerRef.current!,
            start: opts.triggerStart,
            end: opts.triggerEnd,
            scrub: opts.scrub,
            markers: opts.markers,
          },
        }
      );
    });

    return () => ctx.revert(); // Cleanup on unmount
  }, [options]);

  return containerRef;
}

/**
 * Alternative hook for individual element animation
 */
export function useElementScrollAnimation(
  ref: React.RefObject<HTMLElement>,
  options: ScrollAnimationOptions = {}
) {
  useEffect(() => {
    if (!ref.current) return;

    const opts = { ...defaultOptions, ...options };

    const ctx = gsap.context(() => {
      gsap.fromTo(
        ref.current,
        {
          y: opts.fromY,
          opacity: opts.fromOpacity,
        },
        {
          y: 0,
          opacity: 1,
          duration: opts.duration,
          delay: opts.delay,
          ease: opts.ease,
          scrollTrigger: {
            trigger: ref.current!,
            start: opts.triggerStart,
            end: opts.triggerEnd,
            scrub: opts.scrub,
            markers: opts.markers,
          },
        }
      );
    });

    return () => ctx.revert();
  }, [ref, options]);
}
