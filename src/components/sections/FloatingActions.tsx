"use client";
/**
 * Floating WhatsApp + Call: mobile bottom bar, desktop pill. Appears once the hero has scrolled
 * out of view, and steps aside while the booking form is on screen. Hidden state is `inert`
 * (not focusable, not announced) and uses transform/opacity only.
 */
import { useEffect, useState } from "react";
import { CalendarCheck, MessageCircle, Phone } from "lucide-react";
import { floatingActions, sectionIds } from "@/content/site";
import { useMediaQuery } from "@/components/motion/hooks";
import { cn } from "@/lib/utils";

export default function FloatingActions() {
  const [pastHero, setPastHero] = useState(false);
  const [atBooking, setAtBooking] = useState(false);
  const isMobile = useMediaQuery("(max-width: 767px)");
  const visible = pastHero && !atBooking;

  useEffect(() => {
    const hero = document.getElementById(sectionIds.hero);
    const book = document.getElementById(sectionIds.booking);
    const observers: IntersectionObserver[] = [];
    if (hero) {
      const io = new IntersectionObserver(([entry]) => {
        // Past the hero = hero is off-screen AND we've scrolled beyond it (not merely below it).
        setPastHero(!entry.isIntersecting && entry.boundingClientRect.top < 0);
      });
      io.observe(hero);
      observers.push(io);
    }
    if (book) {
      const io = new IntersectionObserver(([entry]) => setAtBooking(entry.isIntersecting), {
        rootMargin: "-20% 0px -20% 0px",
      });
      io.observe(book);
      observers.push(io);
    }
    return () => observers.forEach((o) => o.disconnect());
  }, []);

  // Keep focused elements from hiding under the mobile bar.
  useEffect(() => {
    const root = document.documentElement;
    if (visible && isMobile) root.style.scrollPaddingBottom = "5rem";
    return () => {
      root.style.scrollPaddingBottom = "";
    };
  }, [visible, isMobile]);

  const hiddenCls = "pointer-events-none translate-y-6 opacity-0";
  const shownCls = "translate-y-0 opacity-100";
  const base = "fixed z-40 transition-[transform,opacity] duration-300 ease-out";

  return (
    <div role="group" aria-label={floatingActions.groupLabel}>
      {/* Mobile bottom bar */}
      <div
        inert={!visible}
        className={cn(
          base,
          "inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] md:hidden",
          "mx-auto max-w-md rounded-[1.75rem] glass-chrome p-1.5",
          visible ? shownCls : hiddenCls,
        )}
      >
        <div className="grid grid-cols-3 gap-1.5">
          <a
            href={floatingActions.call.href}
            className="flex tap-target flex-col items-center justify-center gap-0.5 rounded-[1.375rem] py-1.5 text-xs font-semibold text-brand-blue-700 hover:bg-white/60"
          >
            <Phone className="size-5" aria-hidden="true" />
            {floatingActions.call.label}
          </a>
          <a
            href={floatingActions.book.href}
            className="flex tap-target flex-col items-center justify-center gap-0.5 rounded-[1.375rem] py-1.5 text-xs font-semibold text-white glass-tint"
          >
            <CalendarCheck className="size-5" aria-hidden="true" />
            {floatingActions.book.label}
          </a>
          <a
            href={floatingActions.whatsapp.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex tap-target flex-col items-center justify-center gap-0.5 rounded-[1.375rem] py-1.5 text-xs font-semibold text-leaf-ink hover:bg-white/60"
          >
            <MessageCircle className="size-5" aria-hidden="true" />
            {floatingActions.whatsapp.label}
          </a>
        </div>
      </div>

      {/* Desktop pill */}
      <div
        inert={!visible}
        className={cn(
          base,
          "right-6 bottom-6 hidden items-center gap-1 rounded-full p-1.5 md:flex",
          "glass-chrome",
          visible ? shownCls : hiddenCls,
        )}
      >
        <a
          href={floatingActions.whatsapp.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex tap-target items-center gap-2 rounded-full px-4 font-display text-sm font-semibold text-leaf-ink hover:bg-white/60"
        >
          <MessageCircle className="size-5" aria-hidden="true" />
          {floatingActions.whatsapp.label}
        </a>
        <a
          href={floatingActions.call.href}
          className="inline-flex tap-target items-center gap-2 rounded-full px-4 font-display text-sm font-semibold text-white glass-tint"
        >
          <Phone className="size-5" aria-hidden="true" />
          {floatingActions.call.label}
        </a>
      </div>
    </div>
  );
}
