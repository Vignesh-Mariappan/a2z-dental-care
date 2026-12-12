"use client";
/**
 * Anniversary dial (owner: sections-a). A ring of one arc per year around a large numeral.
 *
 * Contract (same as <Counter> / <Reveal>): the FINAL state, every arc lit and the full number,
 * is in the static HTML. On mount, only a dial that is still below the fold is dimmed; when it
 * scrolls into view (after the preloader intro) the arcs light up one by one while the numeral
 * counts up in step, then the numeral gives one soft pulse. Reduced motion: static final state.
 * The orbiting dot and inner tick ring are CSS-only and stop under reduced motion.
 * The whole dial is decorative (aria-hidden); the section heading carries the meaning.
 */
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { usePrefersReducedMotion } from "@/components/motion/hooks";
import { onIntroDone } from "@/components/motion/intro";

const SIZE = 240;
const C = SIZE / 2;
const R = 100;
/** Gap between arcs. Must leave a visible gap after the 16-unit round caps (> ~9.2°). */
const GAP_DEG = 13;
const DIM_OPACITY = "0.14";
const DURATION_MS = 1800;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
/** Rotate the decorative rings about the dial's centre (user units), not their own bbox. */
const SPIN_ORIGIN = { transformBox: "view-box", transformOrigin: `${C}px ${C}px` } as const;

const point = (deg: number, r = R) => {
  const rad = ((deg - 90) * Math.PI) / 180;
  return `${(C + r * Math.cos(rad)).toFixed(2)} ${(C + r * Math.sin(rad)).toFixed(2)}`;
};

/** One arc path per year, clockwise from 12 o'clock, with a small gap between arcs. */
function arcs(count: number): string[] {
  const span = 360 / count;
  return Array.from({ length: count }, (_, i) => {
    const start = i * span + GAP_DEG / 2;
    const end = (i + 1) * span - GAP_DEG / 2;
    const large = end - start > 180 ? 1 : 0;
    return `M ${point(start)} A ${R} ${R} 0 ${large} 1 ${point(end)}`;
  });
}

export interface AnniversaryDialProps {
  years: number;
  label: string;
  className?: string;
}

export function AnniversaryDial({ years, label, className }: AnniversaryDialProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);
  const paths = arcs(years);
  // Live value: if reduced motion is switched on later, cleanup restores the final state.
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const num = numRef.current;
    if (!root || !num || reduced || typeof IntersectionObserver === "undefined") {
      return;
    }
    // Already on screen at mount → leave the final state alone (no flash).
    if (root.getBoundingClientRect().top < window.innerHeight) return;

    const segs = Array.from(root.querySelectorAll<SVGPathElement>("[data-seg]"));
    const animations: Animation[] = [];
    let raf = 0;
    let stopIntro = () => {};

    const restore = () => {
      for (const s of segs) s.style.opacity = "";
      num.textContent = String(years);
    };

    segs.forEach((s) => (s.style.opacity = DIM_OPACITY));
    num.textContent = "0";

    const run = () => {
      let lit = 0;
      const start = performance.now();
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION_MS);
        const eased = 1 - Math.pow(1 - t, 3); // cubic.out: arcs land steadily, slowing at the end
        const target = t === 1 ? years : Math.min(years, Math.floor(eased * years + 0.35));
        while (lit < target) {
          const seg = segs[lit];
          if (seg) {
            seg.style.opacity = "1";
            animations.push(
              seg.animate([{ opacity: Number(DIM_OPACITY) }, { opacity: 1 }], {
                duration: 420,
                easing: EASE,
              }),
            );
          }
          lit += 1;
        }
        num.textContent = String(lit);
        if (t < 1) {
          raf = requestAnimationFrame(step);
          return;
        }
        animations.push(
          num.animate(
            [
              { transform: "scale(1)" },
              { transform: "scale(1.08)", offset: 0.35 },
              { transform: "scale(1)" },
            ],
            { duration: 700, easing: EASE },
          ),
        );
      };
      raf = requestAnimationFrame(step);
    };

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        io.disconnect();
        stopIntro = onIntroDone(run);
      },
      { rootMargin: "0px 0px -15% 0px" },
    );
    io.observe(root);

    return () => {
      io.disconnect();
      stopIntro();
      cancelAnimationFrame(raf);
      animations.forEach((a) => a.cancel());
      restore();
    };
  }, [years, reduced]);

  return (
    <div
      ref={rootRef}
      aria-hidden="true"
      className={cn("relative isolate aspect-square select-none", className)}
    >
      {/* Soft brand halo behind the ring */}
      <div className="absolute inset-[14%] -z-10 rounded-full bg-[image:var(--gradient-brand)] opacity-25 blur-2xl" />

      <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="absolute inset-0 size-full overflow-visible">
        <defs>
          <linearGradient
            id="a2z-anniv-grad"
            gradientUnits="userSpaceOnUse"
            x1="20"
            y1="20"
            x2="220"
            y2="220"
          >
            <stop offset="0" stopColor="#2e7dbe" />
            <stop offset="0.55" stopColor="#5db6e8" />
            <stop offset="1" stopColor="#00c2cb" />
          </linearGradient>
        </defs>

        {/* Outer hairline with a slowly orbiting dot */}
        <g style={SPIN_ORIGIN} className="motion-safe:animate-[spin_16s_linear_infinite]">
          <circle cx={C} cy={C} r={114} fill="none" stroke="rgb(46 125 190 / 0.18)" />
          <circle cx={C} cy={C - 114} r={4} fill="#00c2cb" />
          <circle cx={C} cy={C - 114} r={9} fill="#00c2cb" opacity="0.18" />
        </g>

        {/* Track */}
        <circle cx={C} cy={C} r={R} fill="none" stroke="rgb(46 125 190 / 0.08)" strokeWidth={16} />

        {/* One arc per year */}
        {paths.map((d, i) => (
          <path
            key={i}
            data-seg
            d={d}
            fill="none"
            stroke="url(#a2z-anniv-grad)"
            strokeWidth={16}
            strokeLinecap="round"
          />
        ))}

        {/* Inner tick ring, counter-rotating */}
        <g style={SPIN_ORIGIN} className="motion-safe:animate-[spin_40s_linear_infinite_reverse]">
          <circle
            cx={C}
            cy={C}
            r={80}
            fill="none"
            stroke="rgb(46 125 190 / 0.28)"
            strokeWidth={6}
            strokeDasharray="1 7.38"
          />
        </g>
      </svg>

      <div className="absolute inset-0 grid place-content-center text-center">
        <span
          ref={numRef}
          className="inline-block text-gradient-brand font-display text-[5.5rem] leading-none font-extrabold tracking-tight tabular-nums sm:text-[6.5rem] lg:text-[7.5rem]"
        >
          {years}
        </span>
        <span className="mt-1 eyebrow">{label}</span>
      </div>
    </div>
  );
}

export default AnniversaryDial;
