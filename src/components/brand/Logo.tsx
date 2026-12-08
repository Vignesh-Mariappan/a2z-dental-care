/**
 * A2Z Dental Care logo as inline SVG (owner: brand). Server-compatible (no client JS).
 *
 * Variants:
 *  - full:       stacked tooth + "A2Z DENTAL CARE" (the provided a2z-logo.svg, text outlined)
 *  - horizontal: mark left, wordmark right (navbar), about 4:1
 *  - mark:       tooth only (crown + roots), about 1.56:1
 *  - white:      full layout in monochrome white, for dark sections
 * `tone="white"` renders any layout in monochrome white (e.g. a white horizontal footer logo).
 *
 * Stable hooks for animation (LogoAssemble): every part is a <g data-part="crown|roots|wordmark|two">
 * whose own transform is free (positioning transforms sit on inner elements).
 */
import { useId } from "react";
import { clinic } from "@/content/site";
import { cn } from "@/lib/utils";
import { LOGO_COLORS as C, LOGO_GEOMETRY as G, LOGO_PATHS as P } from "./logo-paths";

export type LogoVariant = "full" | "horizontal" | "mark" | "white";

export interface LogoProps {
  variant?: LogoVariant;
  className?: string;
  /** Accessible name; pass "" when the logo is purely decorative next to visible text. */
  title?: string;
  /** Colour treatment. "white" = monochrome white for dark backgrounds. Default: "color". */
  tone?: "color" | "white";
}

export function Logo({
  variant = "horizontal",
  className,
  title = clinic.name,
  tone = variant === "white" ? "white" : "color",
}: LogoProps) {
  const uid = "a2z" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const layout = variant === "white" ? "full" : variant;
  const white = tone === "white";
  const geo = layout === "full" ? G.full : layout === "mark" ? G.mark : G.horizontal;
  const rootsDy = "rootsDy" in geo ? geo.rootsDy : 0;
  const decorative = title === "";

  const ink = white ? "#fff" : C.ink;
  const wordmark = (
    <>
      <g data-part="wordmark" fill={ink}>
        <path d={P.az} />
        <path d={P.dental} />
      </g>
      <g data-part="two" fill={white ? "#fff" : C.two}>
        <path d={P.two} />
      </g>
    </>
  );

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox={geo.viewBox}
      width={geo.width}
      height={geo.height}
      data-variant={variant}
      className={cn("h-10 w-auto", className)}
      {...(decorative
        ? { "aria-hidden": true, focusable: "false" }
        : { role: "img", "aria-labelledby": `${uid}-t` })}
    >
      {!decorative && <title id={`${uid}-t`}>{title}</title>}
      <defs>
        {white ? (
          <mask id={`${uid}-m`} maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="120">
            <rect width="400" height="120" fill="#fff" />
            <path d={P.swoosh} fill="#000" />
          </mask>
        ) : (
          <>
            <radialGradient id={`${uid}-c`} cx="45%" cy="30%" r="75%">
              <stop offset="0" stopColor={C.crown0} />
              <stop offset="1" stopColor={C.crown1} />
            </radialGradient>
            <linearGradient id={`${uid}-r`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C.root0} />
              <stop offset="1" stopColor={C.root1} />
            </linearGradient>
          </>
        )}
      </defs>

      <g data-part="crown">
        {white ? (
          <path d={P.crown} fill="#fff" mask={`url(#${uid}-m)`} />
        ) : (
          <>
            <path d={P.crown} fill={`url(#${uid}-c)`} />
            <path d={P.swoosh} fill="#fff" />
          </>
        )}
      </g>

      {layout === "full" && wordmark}
      {layout === "horizontal" && <g transform={G.horizontal.wordTransform}>{wordmark}</g>}

      <g data-part="roots">
        <path
          d={P.roots}
          fill={white ? "#fff" : `url(#${uid}-r)`}
          transform={rootsDy ? `translate(0 ${rootsDy})` : undefined}
        />
      </g>
    </svg>
  );
}

export default Logo;
