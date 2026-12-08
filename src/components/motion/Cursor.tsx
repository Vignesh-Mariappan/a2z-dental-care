"use client";
/**
 * Custom cursor: a precise dot + a lagging ring that grows over interactive elements.
 * Fine pointers only; never on touch; off under reduced motion (native cursor stays).
 * Opt elements in with `data-cursor="hover"`; links/buttons are detected automatically.
 * Mounted once in layout.tsx.
 */
import { useEffect, useRef } from "react";
import { useFinePointer, usePrefersReducedMotion } from "./hooks";

const INTERACTIVE =
  'a, button, [role="button"], input, select, textarea, label, [data-cursor="hover"]';

export function Cursor() {
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();
  const enabled = fine && !reduced;
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!enabled) return;
    const d = dot.current;
    const r = ring.current;
    if (!d || !r) return;

    const root = document.documentElement;
    root.dataset.cursor = "on";
    const pos = { x: -100, y: -100 };
    const lag = { x: -100, y: -100 };
    let raf = 0;
    let visible = false;

    const loop = () => {
      lag.x += (pos.x - lag.x) * 0.18;
      lag.y += (pos.y - lag.y) * 0.18;
      d.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      r.style.transform = `translate3d(${lag.x}px, ${lag.y}px, 0) translate(-50%, -50%)`;
      raf = requestAnimationFrame(loop);
    };
    const show = (on: boolean) => {
      visible = on;
      d.style.opacity = r.style.opacity = on ? "1" : "0";
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (!visible) {
        lag.x = pos.x;
        lag.y = pos.y;
        show(true);
      }
      const hovering = (e.target as Element | null)?.closest?.(INTERACTIVE);
      r.dataset.hover = hovering ? "true" : "false";
    };
    const onLeave = () => show(false);
    const onDown = () => (r.dataset.down = "true");
    const onUp = () => (r.dataset.down = "false");

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      delete root.dataset.cursor;
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[9999]">
      <div
        ref={ring}
        className="absolute top-0 left-0 size-9 rounded-full border border-brand-blue/60 opacity-0 transition-[width,height,background-color,border-color,opacity] duration-300 ease-out data-[down=true]:size-7 data-[hover=true]:size-14 data-[hover=true]:border-teal/70 data-[hover=true]:bg-aqua/10"
      />
      <div
        ref={dot}
        className="absolute top-0 left-0 size-1.5 rounded-full bg-brand-blue-700 opacity-0"
      />
    </div>
  );
}

export default Cursor;
