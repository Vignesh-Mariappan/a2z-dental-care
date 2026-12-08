"use client";
/**
 * Logo-assembly animation (owner: brand): the crown slides down and the roots slide up toward the
 * wordmark band, then the red "2" pops in with a spring. Pure CSS, so it starts at first paint
 * (no waiting for hydration) and needs no JS to finish. JS only reports `onComplete`.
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
import { useEffect, useEffectEvent, useRef } from "react";
import { onIntroDone } from "@/components/motion/intro";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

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

/** Timeline (s). Total assembly ≈ 0.75s so the preloader (plus a 0.2s fade) stays under 1s. */
export const LOGO_ASSEMBLE_MS = 750;

const S = "[data-logo-assemble]";
const CSS = `
${S} [data-part]{transform-box:fill-box;transform-origin:50% 50%}
@keyframes a2z-la-crown{from{transform:translateY(-110px);opacity:0}to{transform:none;opacity:1}}
@keyframes a2z-la-roots{from{transform:translateY(110px);opacity:0}to{transform:none;opacity:1}}
@keyframes a2z-la-word{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
@keyframes a2z-la-two{from{opacity:0;transform:scale(0)}to{opacity:1;transform:none}}
${S}[data-play=mount] [data-part=crown]{animation:a2z-la-crown .45s ${EXPO} both}
${S}[data-play=mount] [data-part=roots]{animation:a2z-la-roots .45s ${EXPO} both}
${S}[data-play=mount] [data-part=wordmark]{animation:a2z-la-word .35s ease-out .08s both}
${S}[data-play=mount] [data-part=two]{animation:a2z-la-two .38s ${BACK} .37s both;animation-timing-function:${SPRING}}
${S}[data-play=intro] [data-part=crown],${S}[data-play=intro] [data-part=roots]{transition:transform .5s ${EXPO},opacity .35s ease-out}
${S}[data-play=intro] [data-part=wordmark]{transition:opacity .35s ease-out .08s,transform .35s ease-out .08s}
${S}[data-play=intro] [data-part=two]{transition:opacity .1s linear .4s,transform .4s ${BACK} .4s;transition-timing-function:linear,${SPRING}}
html[data-intro=pending] ${S}[data-play=intro] [data-part=crown]{transform:translateY(-110px);opacity:0}
html[data-intro=pending] ${S}[data-play=intro] [data-part=roots]{transform:translateY(110px);opacity:0}
html[data-intro=pending] ${S}[data-play=intro] [data-part=wordmark]{transform:scale(.94);opacity:0}
html[data-intro=pending] ${S}[data-play=intro] [data-part=two]{transform:scale(0);opacity:0}
@media (prefers-reduced-motion:reduce){${S} [data-part]{animation:none!important;transition:none!important}}
`;

/** Resolves when every CSS animation/transition inside `el` has finished (immediately if none). */
function whenSettled(el: Element): Promise<unknown> {
  if (typeof el.getAnimations !== "function") {
    return new Promise((r) => setTimeout(r, LOGO_ASSEMBLE_MS));
  }
  return Promise.allSettled(el.getAnimations({ subtree: true }).map((a) => a.finished));
}

export function LogoAssemble({
  className,
  play = true,
  onComplete,
  playOn = "mount",
  variant = "full",
  title = "",
}: LogoAssembleProps) {
  const ref = useRef<HTMLSpanElement>(null);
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

  return (
    <span
      ref={ref}
      data-logo-assemble=""
      data-play={mode}
      className={cn("inline-block leading-none", className)}
    >
      <style href="a2z-logo-assemble" precedence="default">
        {CSS}
      </style>
      <Logo variant={variant} title={title} className="h-full w-auto" />
    </span>
  );
}

export default LogoAssemble;
