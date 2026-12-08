"use client";
/**
 * Global Motion (motion.dev) config: honours prefers-reduced-motion for every `motion.*`
 * component (transform/layout animations are skipped, opacity still fades).
 * Motion v15's `motion` component loads its features asynchronously, so no LazyMotion needed.
 */
import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";

export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export default MotionProvider;
