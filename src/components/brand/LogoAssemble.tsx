"use client";
/**
 * STUB (owner: brand). Logo-assembly animation: crown slides down, roots slide up toward the
 * wordmark band, then the red "2" pops in with a spring. Reduced motion → static logo.
 * Keep this props contract.
 */
import { Logo } from "./Logo";

export interface LogoAssembleProps {
  className?: string;
  /** Start playing immediately (default true). */
  play?: boolean;
  onComplete?: () => void;
}

export function LogoAssemble({ className }: LogoAssembleProps) {
  return <Logo variant="full" className={className} title="" />;
}

export default LogoAssemble;
