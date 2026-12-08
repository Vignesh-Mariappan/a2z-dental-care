"use client";
/**
 * Sticky nav (owner: sections-a). Root is <header> with a <nav aria-label="Main">.
 * - a detached Liquid Glass capsule floating below the top edge (dense "chrome" glass, so links
 *   stay legible over any content scrolling underneath)
 * - hides on scroll-down, reveals on scroll-up (and whenever focus is inside it)
 * - Motion `layoutId` pill marks the active section (IntersectionObserver)
 * - full-screen mobile Sheet with staggered links; Lenis is paused while it is open
 * - "Book Appointment" CTA is always visible (short label on very small screens)
 */
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type MouseEvent } from "react";
import dynamic from "next/dynamic";
import { MenuIcon } from "lucide-react";
import { clinic, nav, sectionIds } from "@/content/site";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { useSmoothScroll } from "@/components/motion/SmoothScroll";
import { cn } from "@/lib/utils";

// Radix Dialog stack is loaded on demand (first open / trigger intent), not in the initial bundle.
const loadMenu = () => import("./NavMobileMenu");
const NavMobileMenu = dynamic(loadMenu, { ssr: false });
const preloadMenu = () => {
  void loadMenu();
};

const NAV_OFFSET = 88;
const linkIds = nav.links.map((l) => l.href.slice(1));
const watchedIds = Object.values(sectionIds);

export default function Nav() {
  const lenis = useSmoothScroll();
  const headerRef = useRef<HTMLElement>(null);
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [menuLoaded, setMenuLoaded] = useState(false);
  const listRef = useRef<HTMLUListElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const skipRefocusRef = useRef(false);
  const [pill, setPill] = useState({ x: 0, w: 0, ready: false, animate: false });

  // Position the pill under the active desktop link (re-measured on resize / font load).
  useLayoutEffect(() => {
    const measure = () => {
      const list = listRef.current;
      if (!list || !active) return;
      const link = list.querySelector<HTMLElement>(`[data-nav-id="${active}"]`);
      if (!link || link.offsetWidth === 0) return;
      setPill((p) => ({ ...p, x: link.offsetLeft, w: link.offsetWidth, ready: true }));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  // Enable the slide transition only after the first placement (so it fades in, not flies in).
  useEffect(() => {
    if (!pill.ready || pill.animate) return;
    const id = requestAnimationFrame(() => setPill((p) => ({ ...p, animate: true })));
    return () => cancelAnimationFrame(id);
  }, [pill.ready, pill.animate]);

  // Scroll direction (hide on scroll-down). rAF-throttled, passive.
  useEffect(() => {
    let lastY = window.scrollY;
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const dy = y - lastY;
      if (y < 160) setHidden(false);
      else if (dy > 6) setHidden(true);
      else if (dy < -6) setHidden(false);
      if (Math.abs(dy) > 6) lastY = y;
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // Active section: the section crossing the middle band of the viewport.
  useEffect(() => {
    const els = watchedIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (!els.length || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          setActive(linkIds.includes(e.target.id) ? e.target.id : null);
        }
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  // Pause smooth scroll while the sheet is open.
  useEffect(() => {
    if (!lenis) return;
    if (open) lenis.stop();
    else lenis.start();
    return () => lenis.start();
  }, [open, lenis]);

  const showHeader = !hidden || open;

  // Mobile links: close the sheet first, then scroll (the dialog scroll-lock would swallow the jump).
  const goTo = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, href: string) => {
      const target = document.getElementById(href.slice(1));
      if (!target) return;
      e.preventDefault();
      skipRefocusRef.current = true;
      setOpen(false);
      window.setTimeout(() => {
        if (lenis) lenis.scrollTo(target, { offset: -NAV_OFFSET });
        else target.scrollIntoView({ behavior: "smooth", block: "start" });
        history.replaceState(null, "", href);
      }, 320);
    },
    [lenis],
  );

  return (
    <header
      ref={headerRef}
      onFocusCapture={() => setHidden(false)}
      className={cn(
        "fixed inset-x-0 top-0 z-50 pt-2.5 transition-transform duration-500 ease-[var(--ease-out-expo)] motion-reduce:transition-none sm:pt-3",
        showHeader ? "translate-y-0" : "-translate-y-[calc(100%+1rem)]",
      )}
    >
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 w-[calc(100%-1.25rem)] max-w-[78rem] items-center justify-between gap-3 rounded-full glass-chrome pr-2 pl-4 sm:w-[calc(100%-2rem)] sm:pl-5"
      >
        <a
          href={`#${sectionIds.hero}`}
          aria-label={`${clinic.name}, back to top`}
          className="flex tap-target shrink-0 items-center rounded-lg"
        >
          <Logo variant="horizontal" title="" className="h-9 w-auto sm:h-10" />
        </a>

        <ul ref={listRef} className="relative hidden items-center gap-1 lg:flex">
          {/* Active-section pill: ONE element slid under the active link (CSS only, no Motion). */}
          <li
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute top-1/2 left-0 h-11 -translate-y-1/2 rounded-full bg-white/70 shadow-[inset_0_1px_0_rgb(255_255_255/0.95),inset_0_0_0_1px_rgb(46_125_190/0.18),0_6px_16px_-8px_rgb(29_103_165/0.45)]",
              pill.animate &&
                "transition-[transform,width,opacity] duration-500 ease-[cubic-bezier(0.34,1.35,0.64,1)] motion-reduce:transition-none",
              !pill.animate && "transition-none",
              active && pill.ready ? "opacity-100" : "opacity-0",
            )}
            style={{ width: pill.w, transform: `translate3d(${pill.x}px, -50%, 0)` }}
          />
          {nav.links.map((l) => {
            const id = l.href.slice(1);
            const isActive = active === id;
            return (
              <li key={l.href}>
                <a
                  href={l.href}
                  data-nav-id={id}
                  aria-current={isActive ? "location" : undefined}
                  className={cn(
                    "relative inline-flex tap-target items-center rounded-full px-4 font-display text-sm font-semibold transition-colors",
                    isActive ? "text-brand-blue-900" : "text-ink-soft hover:text-brand-blue-700",
                  )}
                >
                  <span className="relative">{l.label}</span>
                </a>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <Button asChild variant="brand" size="default" className="px-4 sm:px-5">
            <a href={nav.cta.href}>
              <span className="sm:hidden">Book</span>
              <span className="hidden sm:inline">{nav.cta.label}</span>
            </a>
          </Button>

          <Button
            ref={menuButtonRef}
            variant="glass"
            size="icon"
            className="lg:hidden"
            aria-label={nav.menuLabel}
            aria-haspopup="dialog"
            aria-expanded={open}
            onPointerEnter={preloadMenu}
            onFocus={preloadMenu}
            onTouchStart={preloadMenu}
            onClick={() => {
              setMenuLoaded(true);
              setOpen(true);
            }}
          >
            <MenuIcon className="size-5" aria-hidden="true" />
          </Button>
          {menuLoaded && (
            <NavMobileMenu
              open={open}
              onOpenChange={setOpen}
              active={active}
              goTo={goTo}
              returnFocusRef={menuButtonRef}
              skipRefocusRef={skipRefocusRef}
            />
          )}
        </div>
      </nav>
    </header>
  );
}
