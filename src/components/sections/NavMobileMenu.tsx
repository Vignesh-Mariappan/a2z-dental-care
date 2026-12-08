"use client";
/**
 * Full-screen mobile menu (owner: sections-a). Lives in its own module so the Radix Dialog stack
 * (sheet) stays OUT of the initial bundle: Nav loads it on first open (and preloads it on
 * pointerenter / focus / touchstart of the trigger). Mounted already open.
 */
import type { MouseEvent, RefObject } from "react";
import { m } from "motion/react";
import { MotionRoot } from "@/components/motion/MotionRoot";
import { clinic, nav } from "@/content/site";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

export interface NavMobileMenuProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  active: string | null;
  goTo: (e: MouseEvent<HTMLAnchorElement>, href: string) => void;
  /** Menu button; focus returns here on close unless a link scrolled the page. */
  returnFocusRef: RefObject<HTMLElement | null>;
  skipRefocusRef: RefObject<boolean>;
}

export default function NavMobileMenu({
  open,
  onOpenChange,
  active,
  goTo,
  returnFocusRef,
  skipRefocusRef,
}: NavMobileMenuProps) {
  return (
    <MotionRoot>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          onCloseAutoFocus={(e) => {
            if (skipRefocusRef.current) {
              skipRefocusRef.current = false;
              return;
            }
            e.preventDefault();
            returnFocusRef.current?.focus({ preventScroll: true });
          }}
          className="isolate w-full max-w-none bg-porcelain sm:max-w-none"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-aurora"
          />
          <SheetTitle className="sr-only">{clinic.name} menu</SheetTitle>
          <SheetDescription className="sr-only">
            Jump to a section of the page or book an appointment.
          </SheetDescription>
          <div className="flex h-[4.5rem] shrink-0 items-center px-5">
            <Logo variant="horizontal" title="" className="h-9 w-auto" />
          </div>
          <ul
            data-lenis-prevent
            className="flex flex-1 flex-col justify-center gap-1 overflow-y-auto px-6"
          >
            {nav.links.map((l, i) => (
              <m.li
                key={l.href}
                initial={{ opacity: 0, y: 24 }}
                animate={open ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
                transition={{
                  delay: open ? 0.12 + i * 0.06 : 0,
                  duration: 0.5,
                  ease: [0.16, 1, 0.3, 1],
                }}
              >
                <SheetClose asChild>
                  <a
                    href={l.href}
                    onClick={(e) => goTo(e, l.href)}
                    aria-current={active === l.href.slice(1) ? "location" : undefined}
                    className={cn(
                      "flex tap-target items-center rounded-2xl px-3 py-3 font-display text-3xl font-bold tracking-tight",
                      active === l.href.slice(1) ? "text-brand-blue-700" : "text-ink",
                    )}
                  >
                    {l.label}
                  </a>
                </SheetClose>
              </m.li>
            ))}
          </ul>
          <div className="shrink-0 p-6 pb-8">
            <SheetClose asChild>
              <Button asChild variant="brand" size="lg" className="w-full">
                <a href={nav.cta.href} onClick={(e) => goTo(e, nav.cta.href)}>
                  {nav.cta.label}
                </a>
              </Button>
            </SheetClose>
          </div>
        </SheetContent>
      </Sheet>
    </MotionRoot>
  );
}
