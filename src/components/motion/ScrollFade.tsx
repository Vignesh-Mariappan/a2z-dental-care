"use client";
/**
 * ScrollFade: Wrapper component for adding scroll-triggered fade and slide animations
 * to sections using GSAP ScrollTrigger. Applies to direct children with [data-scroll-item].
 */
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface ScrollFadeProps {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
  duration?: number;
  delay?: number;
  fromY?: number;
  fromOpacity?: number;
  ease?: string;
}

export function ScrollFade({
  children,
  className = "",
  stagger = 0.1,
  duration = 0.8,
  delay = 0,
  fromY = 50,
  fromOpacity = 0,
  ease = "power3.out",
}: ScrollFadeProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const items = containerRef.current.querySelectorAll("[data-scroll-item]");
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
          delay,
          stagger,
          ease,
          scrollTrigger: {
            trigger: containerRef.current!,
            start: "top 80%",
            end: "top 20%",
            markers: false,
          },
        }
      );
    });

    return () => ctx.revert();
  }, [stagger, duration, delay, fromY, fromOpacity, ease]);

  return (
    <div ref={containerRef} className={className}>
      {children}
    </div>
  );
}

export default ScrollFade;
