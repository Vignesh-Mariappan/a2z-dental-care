"use client";
/**
 * Clinic photo gallery: bento grid, clip-path reveal on scroll, accessible lightbox
 * (Radix Dialog: focus trap, Esc, arrow-key navigation, Lenis paused while open).
 * Rendered only when flags.gallery is true AND real photos exist in site.ts.
 */
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ourClinic } from "@/content/site";
import { useSmoothScroll } from "@/components/motion/SmoothScroll";
import { prefersReducedMotion } from "@/components/motion/hooks";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

const extra = ourClinic.galleryLabels;

/** Clip-path reveal for tiles that start below the fold. Visible in SSR; reduced motion → none. */
function ClipTile({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion() || el.getBoundingClientRect().top < window.innerHeight)
      return;
    el.style.clipPath = "inset(100% 0 0 0 round 1.5rem)";
    let anim: Animation | undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        anim = el.animate(
          [
            { clipPath: "inset(100% 0 0 0 round 1.5rem)" },
            { clipPath: "inset(0% 0 0 0 round 1.5rem)" },
          ],
          { duration: 900, easing: "cubic-bezier(0.16, 1, 0.3, 1)", fill: "both" },
        );
        anim.onfinish = () => {
          el.style.clipPath = "";
          anim?.cancel();
        };
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      anim?.cancel();
      el.style.clipPath = "";
    };
  }, []);
  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

const SPANS = ["sm:col-span-2 sm:row-span-2", "", "", "sm:col-span-2", "", ""];

export default function OurClinicGallery() {
  const photos = ourClinic.gallery;
  const [open, setOpen] = useState<number | null>(null);
  const lenis = useSmoothScroll();

  useEffect(() => {
    if (open === null) return;
    lenis?.stop();
    return () => lenis?.start();
  }, [open, lenis]);

  const go = (dir: 1 | -1) =>
    setOpen((i) => (i === null ? i : (i + dir + photos.length) % photos.length));
  const current = open === null ? null : photos[open];

  return (
    <>
      <ul className="grid auto-rows-[12rem] grid-cols-2 gap-3 sm:auto-rows-[14rem] sm:grid-cols-4">
        {photos.map((p, i) => (
          <li key={p.src} className={cn("list-none", SPANS[i % SPANS.length])}>
            <ClipTile className="size-full">
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={`${extra.open}: ${p.alt}`}
                className="group relative block size-full overflow-hidden rounded-3xl"
              >
                {/* eslint-disable-next-line @next/next/no-img-element -- photos are supplied by the clinic as static files */}
                <img
                  src={p.src}
                  alt={p.alt}
                  width={p.width}
                  height={p.height}
                  loading="lazy"
                  decoding="async"
                  className="size-full object-cover transition-transform duration-500 group-hover:scale-105 reduced-motion:transition-none"
                />
              </button>
            </ClipTile>
          </li>
        ))}
      </ul>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent
          className="max-w-4xl border-0 bg-ink p-3 text-white sm:max-w-4xl"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
        >
          <DialogTitle className="sr-only">{extra.title}</DialogTitle>
          <DialogDescription className="sr-only">{current?.alt}</DialogDescription>
          {current && (
            // eslint-disable-next-line @next/next/no-img-element -- see above
            <img
              src={current.src}
              alt={current.alt}
              className="max-h-[75vh] w-full rounded-md object-contain"
            />
          )}
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label={extra.prev}
              className="grid tap-target place-items-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <p className="text-sm text-white/80" aria-hidden="true">
              {open !== null && `${open + 1} / ${photos.length}`}
            </p>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label={extra.next}
              className="grid tap-target place-items-center rounded-full bg-white/10 hover:bg-white/20"
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
