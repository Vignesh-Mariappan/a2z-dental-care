"use client";
/**
 * One bento card (owner: sections-a): 3D tilt + cursor-following spotlight on fine pointers only,
 * and a one-shot icon draw-in when it scrolls into view. Tilt is skipped under reduced motion.
 * Transform/opacity only; pointer updates are rAF-throttled.
 */
import { useEffect, useRef, type ReactNode } from "react";
import { useFinePointer, usePrefersReducedMotion } from "@/components/motion/hooks";
import { cn } from "@/lib/utils";
import { WhyIcon, type WhyIconName } from "./WhyChooseUsIcons";

export interface WhyChooseUsCardProps {
  icon: string;
  title: string;
  body: string;
  highlight?: boolean;
  /** Grid placement classes. */
  className?: string;
  children?: ReactNode;
}

const MAX_TILT = 7;

export function WhyChooseUsCard({
  icon,
  title,
  body,
  highlight = false,
  className,
  children,
}: WhyChooseUsCardProps) {
  const ref = useRef<HTMLElement>(null);
  const fine = useFinePointer();
  const reduced = usePrefersReducedMotion();

  // Draw-in the icon once, when the card enters the viewport.
  useEffect(() => {
    const el = ref.current;
    if (!el || reduced || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) return;
        el.dataset.play = "true";
        io.disconnect();
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  // Tilt + spotlight (fine pointers only).
  useEffect(() => {
    const el = ref.current;
    if (!el || !fine) return;
    let raf = 0;
    let ev: PointerEvent | null = null;

    const paint = () => {
      raf = 0;
      if (!ev) return;
      const r = el.getBoundingClientRect();
      const x = ev.clientX - r.left;
      const y = ev.clientY - r.top;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      if (!reduced) {
        const ry = (x / r.width - 0.5) * 2 * MAX_TILT;
        const rx = -(y / r.height - 0.5) * 2 * MAX_TILT;
        el.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(0)`;
      }
    };
    const onMove = (e: PointerEvent) => {
      ev = e;
      if (!raf) raf = requestAnimationFrame(paint);
    };
    const onEnter = () => {
      el.style.transition = "transform 120ms ease-out";
    };
    const onLeave = () => {
      ev = null;
      el.style.transition = "transform 600ms cubic-bezier(0.16, 1, 0.3, 1)";
      el.style.transform = "";
    };

    el.addEventListener("pointerenter", onEnter);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      el.removeEventListener("pointerenter", onEnter);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
      el.style.transform = "";
    };
  }, [fine, reduced]);

  return (
    <article
      ref={ref}
      className={cn(
        "group relative isolate overflow-hidden rounded-4xl p-6 [transform-style:preserve-3d] sm:p-8",
        highlight
          ? "bg-[linear-gradient(145deg,var(--color-brand-blue-900),var(--color-brand-blue-700)_55%,#00747a)] text-white shadow-glow ring-1 ring-white/20"
          : "text-ink glass",
        className,
      )}
    >
      {/* Cursor-following spotlight */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 fine-pointer:group-hover:opacity-100",
          highlight
            ? "bg-[radial-gradient(360px_circle_at_var(--mx,50%)_var(--my,50%),rgb(255_255_255/0.22),transparent_65%)]"
            : "bg-[radial-gradient(320px_circle_at_var(--mx,50%)_var(--my,50%),rgb(93_182_232/0.28),transparent_65%)]",
        )}
      />
      {children}
      <div
        className={cn(
          "grid size-16 place-items-center rounded-2xl p-3.5 transition-transform duration-500 ease-[var(--ease-spring)] group-hover:scale-110 group-hover:-rotate-3",
          highlight
            ? "bg-white/15 text-white ring-1 ring-white/30"
            : "bg-[image:var(--gradient-pearl)] text-brand-blue-700 ring-1 ring-brand-blue/15",
        )}
      >
        <WhyIcon name={icon as WhyIconName} />
      </div>
      <h3 className="mt-5 text-h3 font-bold">{title}</h3>
      <p className={cn("mt-2 text-base", highlight ? "text-white/90" : "text-slate-text")}>
        {body}
      </p>
    </article>
  );
}

export default WhyChooseUsCard;
