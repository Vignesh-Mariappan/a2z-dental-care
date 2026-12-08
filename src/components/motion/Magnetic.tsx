"use client";
/**
 * Magnetic hover: the child drifts toward the pointer and springs back on leave.
 * Fine pointers only (no effect on touch) and disabled under reduced motion.
 * Wraps the child in an inline-block span; the child keeps its own focus/keyboard behaviour.
 *
 *   <Magnetic><Button>Book Appointment</Button></Magnetic>
 */
import { useRef, type ReactNode } from "react";
import { useGsap } from "./gsap";
import { prefersReducedMotion } from "./hooks";

export interface MagneticProps {
  children: ReactNode;
  /** 0–1: fraction of the pointer offset applied. */
  strength?: number;
  className?: string;
}

export function Magnetic({ children, strength = 0.3, className }: MagneticProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useGsap(
    ({ gsap }) => {
      const el = ref.current;
      if (!el || prefersReducedMotion()) return;
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

      const xTo = gsap.quickTo(el, "x", { duration: 0.5, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.5, ease: "power3.out" });

      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength);
      };
      const onLeave = () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.8, ease: "elastic.out(1, 0.4)", overwrite: true });
      };

      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerleave", onLeave);
      return () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerleave", onLeave);
      };
    },
    [strength],
    ref,
  );

  return (
    <span ref={ref} className={className} style={{ display: "inline-block" }}>
      {children}
    </span>
  );
}

export default Magnetic;
