"use client";
/**
 * Accessible before/after comparison slider (role="slider": arrow keys, Home/End, pointer drag).
 * With no `before`/`after` image it renders a neutral placeholder: never fake patient photos.
 */
import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { smileTransform } from "@/content/site";

const extra = smileTransform.labels;

export interface SliderCase {
  id: string;
  title: string;
  before: string | null;
  after: string | null;
  alt: string;
}

export default function SmileTransformSlider({ item }: { item: SliderCase }) {
  const [pos, setPos] = useState(50);
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFromPointer = (clientX: number) => {
    const r = box.current?.getBoundingClientRect();
    if (!r || r.width === 0) return;
    setPos(Math.min(100, Math.max(0, ((clientX - r.left) / r.width) * 100)));
  };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    setFromPointer(e.clientX);
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (dragging.current) setFromPointer(e.clientX);
  };
  const onPointerUp = () => {
    dragging.current = false;
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : 2;
    const next =
      e.key === "ArrowLeft" || e.key === "ArrowDown"
        ? pos - step
        : e.key === "ArrowRight" || e.key === "ArrowUp"
          ? pos + step
          : e.key === "Home"
            ? 0
            : e.key === "End"
              ? 100
              : null;
    if (next === null) return;
    e.preventDefault();
    setPos(Math.min(100, Math.max(0, next)));
  };

  const hasPhotos = item.before && item.after;

  return (
    <figure>
      <div
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label={smileTransform.sliderLabel}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(pos)}
        aria-valuetext={`${Math.round(pos)}% ${extra.before.toLowerCase()}`}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative aspect-[4/3] w-full cursor-ew-resize touch-pan-y overflow-hidden rounded-3xl bg-pearl select-none"
      >
        {/* After (underneath) */}
        {hasPhotos ? (
          // eslint-disable-next-line @next/next/no-img-element -- consented patient photos, supplied later
          <img
            src={item.after!}
            alt={item.alt}
            draggable={false}
            className="absolute inset-0 size-full object-cover"
          />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(135deg,#eaf8f1,#eef6fb)] text-sm font-semibold text-leaf-ink">
            {extra.after} · {extra.placeholder}
          </div>
        )}
        {/* Before (clipped on top) */}
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          {hasPhotos ? (
            // eslint-disable-next-line @next/next/no-img-element -- see above
            <img
              src={item.before!}
              alt=""
              draggable={false}
              className="absolute inset-0 size-full object-cover"
            />
          ) : (
            <div className="absolute inset-0 grid place-items-center bg-[linear-gradient(135deg,#f6eef7,#e3edf6)] text-sm font-semibold text-brand-blue-700">
              {extra.before} · {extra.placeholder}
            </div>
          )}
        </div>
        {/* Divider + handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_12px_rgb(0_0_0/0.3)]"
          style={{ left: `${pos}%` }}
        >
          <span className="absolute top-1/2 left-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-white text-brand-blue-700 shadow-glow">
            <svg
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m9 7-5 5 5 5M15 7l5 5-5 5" />
            </svg>
          </span>
        </div>
      </div>
      <figcaption className="mt-3 text-sm text-slate-text">
        {item.title}. {smileTransform.consentNote}
      </figcaption>
    </figure>
  );
}
