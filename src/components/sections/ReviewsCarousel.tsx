"use client";
/**
 * Review carousel (client island). Native scroll-snap track (touch swipe works with no JS),
 * mouse drag, prev/next buttons, auto-advance with a pause control.
 * ARIA: carousel + slide roledescriptions, "n of N" slide labels, live region only while paused.
 * Verbatim review text is shown only when present in site.ts; otherwise the reviewer name and
 * the non-quote highlights are shown. Nothing is fabricated.
 */
import { useCallback, useEffect, useRef, useState, type PointerEvent } from "react";
import { ChevronLeft, ChevronRight, Pause, Play, Star } from "lucide-react";
import { reviews, reviewsSection, trust, ui } from "@/content/site";
import { usePrefersReducedMotion } from "@/components/motion/hooks";
import { cn } from "@/lib/utils";

const AUTO_MS = 5500;

const rs = reviewsSection;

/** "Akhil Jacob John" → "AJ"; "Sugashree" → "S". */
const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

export default function ReviewsCarousel() {
  const reduced = usePrefersReducedMotion();
  const trackRef = useRef<HTMLUListElement>(null);
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: false });
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [overflowing, setOverflowing] = useState(false);

  const playing = !reduced && !userPaused && !hovered && !focused && !dragging && overflowing;

  const step = useCallback(
    (dir: 1 | -1) => {
      const track = trackRef.current;
      const slide = track?.firstElementChild as HTMLElement | undefined;
      if (!track || !slide) return;
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
      const w = slide.offsetWidth + gap;
      const max = track.scrollWidth - track.clientWidth;
      const behavior: ScrollBehavior = reduced ? "auto" : "smooth";
      if (dir === 1 && track.scrollLeft >= max - 4) track.scrollTo({ left: 0, behavior });
      else if (dir === -1 && track.scrollLeft <= 4) track.scrollTo({ left: max, behavior });
      else track.scrollBy({ left: dir * w, behavior });
    },
    [reduced],
  );

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => setOverflowing(track.scrollWidth > track.clientWidth + 4);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => step(1), AUTO_MS);
    return () => window.clearInterval(id);
  }, [playing, step]);

  // Mouse drag (touch/pen use native scrolling).
  const onPointerDown = (e: PointerEvent<HTMLUListElement>) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    const track = trackRef.current!;
    drag.current = { active: true, startX: e.clientX, startLeft: track.scrollLeft, moved: false };
  };
  const onPointerMove = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      setDragging(true);
      trackRef.current?.setPointerCapture(e.pointerId);
    }
    if (d.moved) trackRef.current!.scrollLeft = d.startLeft - dx;
  };
  const endDrag = (e: PointerEvent<HTMLUListElement>) => {
    const d = drag.current;
    if (!d.active) return;
    d.active = false;
    if (d.moved) {
      trackRef.current?.releasePointerCapture?.(e.pointerId);
      setDragging(false); // re-enables snap, which settles on the nearest card
    }
  };

  const total = reviews.length;

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={rs.carouselLabel}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={() => setFocused(false)}
    >
      <ul
        ref={trackRef}
        aria-live={playing ? "off" : "polite"}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={(e) => {
          if (drag.current.moved) {
            e.preventDefault();
            e.stopPropagation();
            drag.current.moved = false;
          }
        }}
        className={cn(
          "-mx-1 flex [scrollbar-width:none] gap-4 overflow-x-auto px-1 pt-1 pb-4 [&::-webkit-scrollbar]:hidden",
          dragging ? "cursor-grabbing snap-none select-none" : "snap-x snap-mandatory",
          overflowing && !dragging && "cursor-grab",
          !reduced && !dragging && "scroll-smooth",
        )}
      >
        {reviews.map((r, i) => {
          const link = r.url ?? trust.google.reviewsUrl;
          return (
            <li
              key={r.author}
              className="min-w-0 shrink-0 basis-[88%] snap-start sm:basis-[46%] lg:basis-[32%]"
            >
              <article
                role="group"
                aria-roledescription={rs.slideRoleDescription}
                aria-label={`${i + 1} ${rs.slideOf} ${total}`}
                className="group/review relative flex h-full flex-col overflow-hidden rounded-4xl p-6 glass transition-transform duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 sm:p-7"
              >
                {/* Brand hairline on top: ties the cards to the scoreboard and frames */}
                <span
                  aria-hidden="true"
                  className="absolute inset-x-6 top-0 h-px bg-[image:var(--gradient-brand)] opacity-70"
                />
                <div className="flex items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="grid size-12 shrink-0 place-items-center rounded-full bg-[conic-gradient(from_200deg,#2e7dbe,#5db6e8,#00c2cb,#5cc27a,#2e7dbe)] p-[2px]"
                  >
                    <span className="grid size-full place-items-center rounded-full bg-white">
                      <span className="text-gradient-brand font-display text-base font-bold">
                        {initials(r.author)}
                      </span>
                    </span>
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg font-bold text-ink">{r.author}</h3>
                    <p className="inline-flex items-center gap-1 text-xs font-semibold text-brand-blue-700">
                      <Star className="size-3.5 fill-current text-[#f2b636]" aria-hidden="true" />
                      {reviewsSection.googleBadge}
                      {r.rating !== null && (
                        <span>
                          {" "}
                          · <span className="sr-only">{rs.ratedLabel} </span>
                          {r.rating}/5
                        </span>
                      )}
                    </p>
                  </div>
                </div>
                {r.text ? (
                  <blockquote className="mt-5 text-base leading-relaxed text-slate-text">
                    {r.text}
                  </blockquote>
                ) : (
                  <div className="mt-5">
                    <p className="font-display text-[0.6875rem] font-semibold tracking-[0.16em] text-teal-ink uppercase">
                      {rs.gistLabel}
                    </p>
                    <p className="mt-2 font-display text-lg leading-snug font-semibold text-pretty text-ink">
                      {r.gist}
                    </p>
                  </div>
                )}
                {link && !r.text && (
                  <a
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-auto inline-flex tap-target items-center pt-3 text-sm font-semibold text-brand-blue-700 underline-offset-4 hover:underline"
                  >
                    {reviewsSection.pendingTextNote}
                    <span className="sr-only"> {ui.newTabNote}</span>
                  </a>
                )}
              </article>
            </li>
          );
        })}
      </ul>

      {overflowing && (
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label={reviewsSection.prevLabel}
            className="grid tap-target place-items-center rounded-full border border-brand-blue/30 bg-white/80 text-brand-blue-700 hover:bg-pearl"
          >
            <ChevronLeft className="size-5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label={reviewsSection.nextLabel}
            className="grid tap-target place-items-center rounded-full border border-brand-blue/30 bg-white/80 text-brand-blue-700 hover:bg-pearl"
          >
            <ChevronRight className="size-5" aria-hidden="true" />
          </button>
          {!reduced && (
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? reviewsSection.playLabel : reviewsSection.pauseLabel}
              className="grid tap-target place-items-center rounded-full border border-brand-blue/30 bg-white/80 text-brand-blue-700 hover:bg-pearl"
            >
              {userPaused ? (
                <Play className="size-5" aria-hidden="true" />
              ) : (
                <Pause className="size-5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
