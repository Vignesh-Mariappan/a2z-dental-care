"use client";
/**
 * Motion (motion.dev) root for LAZY islands only. Owner: lead.
 *
 * There is deliberately no global Motion provider: any Motion code in the initial tree costs
 * ~15 KB gz of initial JS (the m render core + motion-dom), which the 180 KB budget cannot
 * afford. So Motion is used only inside components that are themselves loaded lazily
 * (next/dynamic or import() on interaction / near viewport), and each such island wraps its
 * Motion content in <MotionRoot>. That keeps motion out of the initial bundle entirely.
 *
 * CONTRACT
 * - Use `m.*` from "motion/react", never `motion.*` (`strict` throws on motion.*).
 * - Never import "motion/react" from a module that is part of the initial tree.
 * - <MotionConfig reducedMotion="user"> honours prefers-reduced-motion: transform/layout
 *   animations are skipped, opacity still fades.
 */
import type { ReactNode } from "react";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";

export function MotionRoot({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}

export default MotionRoot;
