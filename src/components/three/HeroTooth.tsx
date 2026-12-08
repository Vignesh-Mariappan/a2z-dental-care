"use client";
/**
 * STUB (owner: brand). The R3F glossy iridescent tooth (brand blue/green, logo silhouette),
 * reacting to cursor (spring physics) and scroll. Default export; ONLY ever loaded through
 * HeroToothLoader via next/dynamic (ssr: false) so three.js never enters the initial bundle.
 */
export interface HeroToothProps {
  className?: string;
}

export default function HeroTooth({ className }: HeroToothProps) {
  return <div className={className} aria-hidden="true" />;
}
