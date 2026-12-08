"use client";
/**
 * Hero visual slot used by Hero.tsx (owner: brand). Kept tiny: it is in the initial bundle.
 *  - Always renders the static, decorative poster first (in the static HTML; never hidden by SSR).
 *  - Capability checks run BEFORE any import(): not reduced motion, not Save-Data, not a very
 *    low-memory device (≤ 1 GB), WebGL available. Phones are included so the tooth can be rotated
 *    by touch. Deliberately NOT gated on navigator.hardwareConcurrency: WebKit caps it at 2 on
 *    iOS, so a "cores ≤ 4" rule silently served every iPhone the static poster, and most mid-range
 *    Android phones report deviceMemory 4. One small mesh at capped DPR runs fine on both.
 *    Only then, after the intro, window load (after LCP) and an idle callback, is <HeroTooth> (three.js + R3F) fetched via a plain
 *    dynamic import() — a separate, client-only chunk that never enters the initial bundle.
 *  - The canvas cross-fades in over the poster after its first frame; if anything fails, the
 *    poster simply stays.
 * Keep this props contract.
 */
import { Component, useEffect, useState, type ComponentType, type ReactNode } from "react";
import { hero } from "@/content/site";
import { cn } from "@/lib/utils";
import { onIntroDone } from "@/components/motion/intro";
import { prefersReducedMotion, usePrefersReducedMotion } from "@/components/motion/hooks";
import type { HeroToothProps } from "./HeroTooth";

export interface HeroToothLoaderProps {
  className?: string;
}

/** Keeps the poster if WebGL fails at runtime. */
class Fallback extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Skips 3D only where it would genuinely hurt: data saver on, or ≤ 1 GB RAM (Chromium only). */
function isConstrainedDevice(): boolean {
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean };
    deviceMemory?: number;
  };
  return (
    nav.connection?.saveData === true || (nav.deviceMemory !== undefined && nav.deviceMemory <= 1)
  );
}

function canRun3d(): boolean {
  if (prefersReducedMotion() || isConstrainedDevice()) return false;
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

type IdleWindow = Window & {
  requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
  cancelIdleCallback?: (id: number) => void;
};

export function HeroToothLoader({ className }: HeroToothLoaderProps) {
  const reduced = usePrefersReducedMotion();
  const [Tooth, setTooth] = useState<ComponentType<HeroToothProps> | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!canRun3d()) return;
    const w = window as IdleWindow;
    let cancelled = false;
    let idleId: number | undefined;
    let timer: number | undefined;
    const start = () => {
      import("./HeroTooth").then((m) => !cancelled && setTooth(() => m.default)).catch(() => {});
    };
    const onIdle = () => {
      if (w.requestIdleCallback) idleId = w.requestIdleCallback(start, { timeout: 2500 });
      else timer = window.setTimeout(start, 400);
    };
    const afterLoad = () => {
      if (document.readyState === "complete") onIdle();
      else window.addEventListener("load", onIdle, { once: true });
    };
    const offIntro = onIntroDone(afterLoad);
    return () => {
      cancelled = true;
      offIntro();
      window.removeEventListener("load", onIdle);
      if (idleId !== undefined) w.cancelIdleCallback?.(idleId);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  const show3d = Tooth !== null && !reduced;
  const visible = show3d && ready;
  const fade = "transition-opacity duration-700 ease-out";

  return (
    <div className={cn("relative aspect-square", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element -- static decorative SVG poster */}
      <img
        src={hero.toothPoster}
        alt=""
        width={600}
        height={600}
        decoding="async"
        className={cn("h-full w-full", fade, visible && "opacity-0")}
      />
      {show3d && (
        <Fallback>
          <Tooth
            onReady={() => setReady(true)}
            className={cn("absolute inset-0", fade, visible ? "opacity-100" : "opacity-0")}
          />
        </Fallback>
      )}
    </div>
  );
}

export default HeroToothLoader;
