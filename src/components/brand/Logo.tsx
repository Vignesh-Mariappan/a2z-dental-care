/**
 * STUB (owner: brand). Replace with inline outlined-path SVG variants derived from
 * public/brand/a2z-logo.svg. Keep this props contract.
 */
import { clinic } from "@/content/site";
import { cn } from "@/lib/utils";

export type LogoVariant = "full" | "horizontal" | "mark" | "white";

export interface LogoProps {
  variant?: LogoVariant;
  className?: string;
  /** Accessible name; pass "" when the logo is purely decorative next to visible text. */
  title?: string;
}

export function Logo({ variant = "horizontal", className, title = clinic.name }: LogoProps) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- stub; brand replaces with inline SVG
    <img
      src="/brand/a2z-logo.svg"
      alt={title}
      width={400}
      height={410}
      data-variant={variant}
      className={cn("h-10 w-auto", variant === "white" && "brightness-0 invert", className)}
    />
  );
}

export default Logo;
