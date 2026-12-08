"use client";
/**
 * Count-up number. The FINAL value is in the static HTML (and always exposed to screen readers);
 * when it scrolls into view it counts up from 0 once. If it is on screen at load it waits for
 * the preloader intro. Reduced motion → static final value.
 *
 *   <Counter value={400} suffix="+" />   <Counter value={300} prefix="₹" />
 */
import { useEffect, useRef } from "react";
import { prefersReducedMotion } from "./hooks";
import { onIntroDone } from "./intro";

export interface CounterProps {
  value: number;
  prefix?: string;
  suffix?: string;
  /** Seconds. */
  duration?: number;
  className?: string;
}

const format = (n: number) => new Intl.NumberFormat("en-IN").format(n);

export function Counter({
  value,
  prefix = "",
  suffix = "",
  duration = 1.6,
  className,
}: CounterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const final = `${prefix}${format(value)}${suffix}`;

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || typeof IntersectionObserver === "undefined") return;

    let raf = 0;
    let stopIntro = () => {};
    const run = () => {
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / (duration * 1000));
        const eased = 1 - Math.pow(2, -10 * t); // expo.out
        el.textContent = `${prefix}${format(Math.round(value * (t === 1 ? 1 : eased)))}${suffix}`;
        if (t < 1) raf = requestAnimationFrame(step);
      };
      el.textContent = `${prefix}0${suffix}`;
      raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        stopIntro = onIntroDone(run);
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);

    return () => {
      io.disconnect();
      stopIntro();
      cancelAnimationFrame(raf);
      el.textContent = final;
    };
  }, [value, prefix, suffix, duration, final]);

  return (
    <span className={className}>
      <span ref={ref} aria-hidden="true" className="tabular-nums">
        {final}
      </span>
      <span className="sr-only">{final}</span>
    </span>
  );
}

export default Counter;
