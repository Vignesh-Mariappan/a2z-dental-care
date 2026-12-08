"use client";
/**
 * Services (owner: sections-a): the centrepiece.
 *  - ≥1024px with motion allowed: GSAP ScrollTrigger pins the section and scrubs the header +
 *    9 cards horizontally ("film" strip). The strip mode is switched on by `data-pinned` so the
 *    default markup is a plain native scroller (works with no JS and as the mobile layout).
 *  - <1024px: native CSS scroll-snap carousel with prev/next buttons and a progress bar.
 *  - Reduced motion: never pinned; mobile scroller, or a grid on lg.
 * Each card opens <ServicesDialog>; "Book this treatment" → requestBooking(id).
 * Keyboard: focusing an off-screen card while pinned scrolls the page to bring it into view.
 */
import { useCallback, useRef, useState, type CSSProperties } from "react";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { services, servicesSection } from "@/content/site";
import { useGsap } from "@/components/motion/gsap";
import { prefersReducedMotion } from "@/components/motion/hooks";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { ServicesCard } from "./ServicesCard";
import dynamic from "next/dynamic";

// Radix Dialog stack loads on first card interaction, not in the initial bundle.
const loadDialog = () => import("./ServicesDialog");
const ServicesDialog = dynamic(loadDialog, { ssr: false });
const preloadDialog = () => {
  void loadDialog();
};

const PAD = "clamp(1.25rem, 0.8rem + 2vw, 2.5rem)";
const SECTION_VARS = {
  "--svc-pad": `max(${PAD}, calc((100vw - 80rem) / 2 + ${PAD}))`,
} as CSSProperties;

const PIN_QUERY =
  "(min-width: 1024px) and (min-height: 600px) and (prefers-reduced-motion: no-preference)";

export default function Services() {
  const sectionRef = useRef<HTMLElement>(null);
  const pinRef = useRef<HTMLDivElement>(null);
  const filmRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLUListElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  /** Brings card `i` into view while pinned (keyboard focus). Set by the GSAP effect. */
  const revealCard = useRef<((card: HTMLElement) => void) | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [dialogLoaded, setDialogLoaded] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);

  useGsap(
    ({ gsap }) => {
      const section = sectionRef.current;
      const pin = pinRef.current;
      const film = filmRef.current;
      const bar = barRef.current;
      if (!section || !pin || !film || !bar) return;

      const mm = gsap.matchMedia();
      mm.add(PIN_QUERY, () => {
        section.dataset.pinned = "true";
        const distance = () => Math.max(0, film.scrollWidth - window.innerWidth);

        const tween = gsap.to(film, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: pin,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              bar.style.transform = `scaleX(${self.progress})`;
            },
          },
        });
        const st = tween.scrollTrigger;

        revealCard.current = (card) => {
          if (!st) return;
          const r = card.getBoundingClientRect();
          if (r.left >= 0 && r.right <= window.innerWidth) return;
          const x = Number(gsap.getProperty(film, "x")) || 0;
          const left = r.left - x; // card's left edge in untranslated film coordinates
          const pad = parseFloat(getComputedStyle(film).paddingLeft) || 0;
          const target = Math.min(Math.max(left - pad, 0), distance());
          const y = st.start + (target / (distance() || 1)) * (st.end - st.start);
          const lenis = window.__lenis;
          if (lenis) lenis.scrollTo(y, { immediate: true });
          else window.scrollTo(0, y);
        };

        return () => {
          revealCard.current = null;
          bar.style.transform = "scaleX(0)";
          delete section.dataset.pinned;
        };
      });

      return () => mm.revert();
    },
    [],
    sectionRef,
  );

  const onTrackScroll = useCallback(() => {
    const t = trackRef.current;
    const bar = barRef.current;
    if (!t || !bar || sectionRef.current?.dataset.pinned === "true") return;
    const max = t.scrollWidth - t.clientWidth;
    bar.style.transform = `scaleX(${max > 0 ? t.scrollLeft / max : 0})`;
  }, []);

  const scrollByCard = (dir: 1 | -1) => {
    const t = trackRef.current;
    const card = t?.querySelector<HTMLElement>("[data-svc-card]");
    if (!t || !card) return;
    t.scrollBy({
      left: dir * (card.offsetWidth + 20),
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  };

  const selected = services.find((s) => s.id === openId) ?? null;

  return (
    <section
      ref={sectionRef}
      id={servicesSection.id}
      aria-labelledby={`${servicesSection.id}-heading`}
      style={SECTION_VARS}
      className="group/svc noise relative overflow-clip bg-ink text-white"
    >
      {/* Ambient glows */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-32 size-[32rem] rounded-full bg-brand-blue/30 blur-3xl" />
        <div className="absolute -right-32 -bottom-40 size-[30rem] rounded-full bg-teal/20 blur-3xl" />
        <div className="absolute inset-0 bg-dot-grid [mask-image:radial-gradient(70%_60%_at_50%_40%,#000,transparent)] opacity-25" />
      </div>

      <div
        ref={pinRef}
        className="relative section-y group-data-[pinned=true]/svc:flex group-data-[pinned=true]/svc:h-svh group-data-[pinned=true]/svc:items-center group-data-[pinned=true]/svc:overflow-hidden group-data-[pinned=true]/svc:py-0!"
      >
        <div
          ref={filmRef}
          className="w-full will-change-transform group-data-[pinned=true]/svc:flex group-data-[pinned=true]/svc:w-max group-data-[pinned=true]/svc:items-center group-data-[pinned=true]/svc:gap-10 group-data-[pinned=true]/svc:pr-[var(--svc-pad)] group-data-[pinned=true]/svc:pl-[var(--svc-pad)]"
        >
          <div className="container-site mb-8 group-data-[pinned=true]/svc:mb-0 group-data-[pinned=true]/svc:w-[26rem] group-data-[pinned=true]/svc:max-w-none group-data-[pinned=true]/svc:shrink-0 group-data-[pinned=true]/svc:px-0!">
            <p className="eyebrow text-aqua!">{servicesSection.eyebrow}</p>
            <SplitHeading
              id={`${servicesSection.id}-heading`}
              className="mt-3 text-h2 font-extrabold"
            >
              {servicesSection.heading}
            </SplitHeading>
            <p className="mt-5 max-w-md text-lead text-white/80">{servicesSection.intro}</p>
            <p className="mt-6 hidden items-center gap-2 font-display text-sm font-semibold text-aqua lg:group-data-[pinned=true]/svc:flex">
              {servicesSection.scrollHint}
              <ChevronRightIcon className="size-4" aria-hidden="true" />
            </p>
          </div>

          <ul
            ref={trackRef}
            onScroll={onTrackScroll}
            aria-label={servicesSection.heading}
            tabIndex={0}
            data-lenis-prevent
            onFocusCapture={(e) => {
              const card = (e.target as HTMLElement).closest<HTMLElement>("[data-svc-card]");
              if (card) revealCard.current?.(card);
            }}
            className="flex snap-x snap-mandatory [scrollbar-width:none] gap-5 overflow-x-auto overscroll-x-contain px-[var(--svc-pad)] pb-6 group-data-[pinned=true]/svc:snap-none group-data-[pinned=true]/svc:overflow-visible group-data-[pinned=true]/svc:px-0 group-data-[pinned=true]/svc:pb-0 lg:reduced-motion:grid lg:reduced-motion:snap-none lg:reduced-motion:grid-cols-3 lg:reduced-motion:overflow-visible [&::-webkit-scrollbar]:hidden"
          >
            {services.map((s, i) => (
              <ServicesCard
                key={s.id}
                service={s}
                index={i}
                onOpen={(id, trigger) => {
                  openerRef.current = trigger;
                  setDialogLoaded(true);
                  setOpenId(id);
                }}
                onIntent={preloadDialog}
              />
            ))}
          </ul>
        </div>

        {/* Progress + prev/next. Absolutely placed at the bottom while pinned. */}
        <div className="container-site mt-2 flex items-center gap-4 group-data-[pinned=true]/svc:absolute group-data-[pinned=true]/svc:inset-x-0 group-data-[pinned=true]/svc:bottom-8 group-data-[pinned=true]/svc:mx-auto group-data-[pinned=true]/svc:mt-0 lg:reduced-motion:hidden">
          <div aria-hidden="true" className="h-1 flex-1 overflow-hidden rounded-full bg-white/15">
            <div
              ref={barRef}
              className="h-full origin-left rounded-full bg-[image:var(--gradient-brand)]"
              style={{ transform: "scaleX(0)" }}
            />
          </div>
          <div className="flex gap-2 group-data-[pinned=true]/svc:hidden">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              aria-label={servicesSection.prevLabel}
              className="inline-flex tap-target items-center justify-center rounded-full text-white glass-dark transition-transform hover:scale-105"
            >
              <ChevronLeftIcon className="size-5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              aria-label={servicesSection.nextLabel}
              className="inline-flex tap-target items-center justify-center rounded-full text-white glass-dark transition-transform hover:scale-105"
            >
              <ChevronRightIcon className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {(selected || dialogLoaded) && (
        <ServicesDialog
          service={selected}
          onClose={() => setOpenId(null)}
          returnFocusRef={openerRef}
        />
      )}
    </section>
  );
}
