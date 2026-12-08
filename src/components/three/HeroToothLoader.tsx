"use client";
/**
 * STUB (owner: brand). Hero visual slot used by Hero.tsx:
 *  - always renders the static poster (/illustrations/hero-tooth-poster.svg, AVIF later) first;
 *  - lazy-loads <HeroTooth> with next/dynamic (ssr: false) after LCP / on idle, only when NOT
 *    reduced motion, NOT low-power (hardwareConcurrency <= 4, saveData) and on wider screens.
 * Keep this props contract.
 */
import { hero } from "@/content/site";
import { cn } from "@/lib/utils";

export interface HeroToothLoaderProps {
  className?: string;
}

export function HeroToothLoader({ className }: HeroToothLoaderProps) {
  return (
    <div className={cn("relative aspect-square", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static SVG poster */}
      <img src={hero.toothPoster} alt="" width={600} height={600} className="h-full w-full" />
      <span className="sr-only">{hero.toothLabel}</span>
    </div>
  );
}

export default HeroToothLoader;
