"use client";
/**
 * Logo-assembly animation (owner: brand): the crown slides down and the roots slide up toward the
 * wordmark band, then the red "2" pops in with a spring. Pure CSS, so it starts at first paint
 * (no waiting for hydration) and needs no JS to finish. JS only reports `onComplete`.
 *
 * Each part is its own stacked <svg> box, so the transform/opacity animations run on the
 * compositor and keep playing smoothly even while hydration blocks the main thread
 * (transforms on SVG child elements would freeze).
 *
 * Modes (`playOn`):
 *  - "mount" (default): plays from first paint while `play` is true (used by the Preloader, which
 *    only exists on screen while <html data-intro="pending">).
 *  - "intro": for logos on the page (e.g. Hero). The parts wait, hidden under the preloader, only
 *    while <html data-intro="pending">, and assemble the moment the intro is done. On later visits
 *    (intro already done) and with reduced motion the logo is simply static and visible.
 *
 * Size it with a height class (e.g. "h-32"); width follows the logo aspect ratio.
 *
 * Reduced motion: the preloader never runs (boot script), the "intro" mode never hides anything,
 * and the explicit media query below disables the keyframes.
 */
import { useEffect, useEffectEvent, useId, useRef } from "react";
import { cn } from "@/lib/utils";
import { onIntroDone } from "@/components/motion/intro";
import { LOGO_COLORS as C, LOGO_GEOMETRY as G, LOGO_PATHS as P } from "./logo-paths";

export interface LogoAssembleProps {
  className?: string;
  /** Start playing immediately (default true). Ignored when `playOn="intro"`. */
  play?: boolean;
  onComplete?: () => void;
  /** "mount" (default) plays from first paint; "intro" assembles when the preloader finishes. */
  playOn?: "mount" | "intro";
  /** Layout to assemble. Default "full" (stacked, with wordmark). */
  variant?: "full" | "mark";
  /** Accessible name. Default "" (decorative). */
  title?: string;
}

/** Damped spring (ζ≈0.42) sampled for CSS linear(); falls back to an overshooting cubic-bezier. */
const SPRING =
  "linear(0, 0.087, 0.296, 0.555, 0.805, 1.009, 1.148, 1.219, 1.232, 1.203, 1.15, 1.089, 1.033, 0.988, 0.96, 0.947, 0.947, 0.955, 0.968, 0.983, 0.995, 1.005, 1.01, 1.013, 1.012, 1.01, 1.007, 1.003, 1)";
const EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";
const BACK = "cubic-bezier(0.34, 1.56, 0.64, 1)";

/** Assembly length (ms). The preloader adds a 0.2s fade, so the whole intro stays under 1s. */
export const LOGO_ASSEMBLE_MS = 750;

const S = "[data-logo-assemble]";
const I = `html[data-intro=pending] ${S}[data-play=intro]`;
const CSS = `
${S} [data-part=two]{transform-origin:${G.full.twoOrigin}}
${S}{--la-d:27%}${S}[data-variant=mark]{--la-d:42%}
@keyframes a2z-la-crown{from{transform:translateY(calc(var(--la-d) * -1));opacity:0}to{transform:none;opacity:1}}
@keyframes a2z-la-roots{from{transform:translateY(var(--la-d));opacity:0}to{transform:none;opacity:1}}
@keyframes a2z-la-word{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:none}}
@keyframes a2z-la-two{from{opacity:0;transform:scale(0)}to{opacity:1;transform:none}}
${S}[data-play=mount] [data-part=crown]{animation:a2z-la-crown .45s ${EXPO} both}
${S}[data-play=mount] [data-part=roots]{animation:a2z-la-roots .45s ${EXPO} both}
${S}[data-play=mount] [data-part=wordmark]{animation:a2z-la-word .35s ease-out .08s both}
${S}[data-play=mount] [data-part=two]{animation:a2z-la-two .38s ${BACK} .37s both;animation-timing-function:${SPRING}}
${S}[data-play=intro] [data-part=crown],${S}[data-play=intro] [data-part=roots]{transition:transform .5s ${EXPO},opacity .35s ease-out}
${S}[data-play=intro] [data-part=wordmark]{transition:opacity .35s ease-out .08s,transform .35s ease-out .08s}
${S}[data-play=intro] [data-part=two]{transition:opacity .1s linear .4s,transform .4s ${BACK} .4s;transition-timing-function:linear,${SPRING}}
${I} [data-part=crown]{transform:translateY(calc(var(--la-d) * -1));opacity:0}
${I} [data-part=roots]{transform:translateY(var(--la-d));opacity:0}
${I} [data-part=wordmark]{transform:scale(.96);opacity:0}
${I} [data-part=two]{transform:scale(0);opacity:0}
@media (prefers-reduced-motion:reduce){${S} [data-part]{animation:none!important;transition:none!important}}
`;

/** Resolves when every CSS animation/transition inside `el` has finished (immediately if none). */
function whenSettled(el: Element): Promise<unknown> {
  if (typeof el.getAnimations !== "function") {
    return new Promise((r) => setTimeout(r, LOGO_ASSEMBLE_MS));
  }
  return Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished));
}

const LAYER = "absolute inset-0 h-full w-full overflow-visible";

export function LogoAssemble({
  className,
  play = true,
  onComplete,
  playOn = "mount",
  variant = "full",
  title = "",
}: LogoAssembleProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const uid = "a2zla" + useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const complete = useEffectEvent(() => onComplete?.());
  const hasOnComplete = onComplete !== undefined;

  useEffect(() => {
    const el = ref.current;
    if (!el || !hasOnComplete) return;
    let cancelled = false;
    const finish = () => {
      if (!cancelled) complete();
    };
    if (playOn === "intro") {
      const off = onIntroDone(() => requestAnimationFrame(() => whenSettled(el).then(finish)));
      return () => {
        cancelled = true;
        off();
      };
    }
    if (!play) return;
    whenSettled(el).then(finish);
    return () => {
      cancelled = true;
    };
  }, [play, playOn, hasOnComplete]);

  const mode = playOn === "intro" ? "intro" : play ? "mount" : "off";
  const geo = variant === "mark" ? G.mark : G.full;
  const rootsDy = variant === "mark" ? G.mark.rootsDy : 0;
  const svgProps = {
    viewBox: geo.viewBox,
    className: LAYER,
    "aria-hidden": true,
    focusable: "false" as const,
  };

  return (
    <span
      ref={ref}
      data-logo-assemble=""
      data-play={mode}
      data-variant={variant}
      className={cn("inline-block leading-none", className)}
      {...(title ? { role: "img", "aria-label": title } : { "aria-hidden": true })}
    >
      <style href="a2z-logo-assemble" precedence="default">
        {CSS}
      </style>
      <span
        className="relative block h-full"
        style={{ aspectRatio: `${geo.width} / ${geo.height}` }}
      >
        <svg data-part="crown" {...svgProps}>
          <defs>
            <radialGradient id={`${uid}-c`} cx="45%" cy="30%" r="75%">
              <stop offset="0" stopColor={C.crown0} />
              <stop offset="1" stopColor={C.crown1} />
            </radialGradient>
          </defs>
          <path d={P.crown} fill={`url(#${uid}-c)`} />
          <path d={P.swoosh} fill="#fff" />
        </svg>
        {variant === "full" && (
          <>
            <svg data-part="wordmark" {...svgProps} fill={C.ink}>
              <path d={P.az} />
              <path d={P.dental} />
            </svg>
            <svg data-part="two" {...svgProps} fill={C.two}>
              <path d={P.two} />
            </svg>
          </>
        )}
        <svg data-part="roots" {...svgProps}>
          <defs>
            <linearGradient id={`${uid}-r`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={C.root0} />
              <stop offset="1" stopColor={C.root1} />
            </linearGradient>
          </defs>
          <path
            d={P.roots}
            fill={`url(#${uid}-r)`}
            transform={rootsDy ? `translate(0 ${rootsDy})` : undefined}
          />
        </svg>
      </span>
    </span>
  );
}

export default LogoAssemble;
