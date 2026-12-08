"use client";
/**
 * Treatment dialog (owner: sections-a): full description + "Book this treatment", which closes
 * the dialog and calls requestBooking(id) so the booking form is pre-filled. Smooth scroll is
 * paused while open; the inner scroller carries data-lenis-prevent.
 */
import { useEffect, useRef, type RefObject } from "react";
import { CalendarCheckIcon } from "lucide-react";
import { servicesSection, type Service } from "@/content/site";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { useSmoothScroll } from "@/components/motion/SmoothScroll";
import { requestBooking } from "@/lib/booking-intent";

export interface ServicesDialogProps {
  service: Service | null;
  /** Element that opened the dialog; focus returns here on close (controlled open has no Trigger). */
  returnFocusRef?: RefObject<HTMLElement | null>;
  onClose: () => void;
}

export function ServicesDialog({ service, onClose, returnFocusRef }: ServicesDialogProps) {
  const lenis = useSmoothScroll();
  const open = service !== null;
  const bookedRef = useRef(false);

  useEffect(() => {
    if (!lenis) return;
    if (open) lenis.stop();
    else lenis.start();
    return () => lenis.start();
  }, [open, lenis]);

  const book = () => {
    if (!service) return;
    const id = service.id;
    bookedRef.current = true;
    onClose();
    // Let the dialog's scroll lock release first, then jump to the (pre-filled) booking form.
    window.setTimeout(() => requestBooking(id), 280);
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          // Booking jumps elsewhere on the page: don't pull focus (and scroll) back to the card.
          if (bookedRef.current) bookedRef.current = false;
          else returnFocusRef?.current?.focus({ preventScroll: true });
        }}
        data-lenis-prevent
        className="max-h-[90dvh] gap-0 overflow-y-auto overscroll-contain rounded-4xl p-0 sm:max-w-3xl"
      >
        {service && (
          <div className="grid sm:grid-cols-[0.9fr_1.1fr]">
            <div className="relative flex flex-col justify-center gap-4 bg-[image:var(--gradient-pearl)] p-6 pt-14 sm:p-8">
              {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG illustration */}
              <img
                src={service.illustration}
                alt=""
                width={480}
                height={360}
                decoding="async"
                className="w-full"
              />
              {service.accentPhoto && (
                <ResponsiveImage
                  name={service.accentPhoto.name}
                  alt={service.accentPhoto.alt}
                  sizes="(min-width: 640px) 320px, 90vw"
                  className="max-h-48 rounded-3xl shadow-glass"
                  style={{ aspectRatio: "16 / 9" }}
                />
              )}
            </div>
            <div className="flex flex-col gap-4 p-6 pt-8 sm:p-8">
              <p className="eyebrow">{service.name}</p>
              <DialogTitle className="font-display text-2xl leading-tight font-extrabold text-ink sm:text-3xl">
                {service.seoTitle}
              </DialogTitle>
              <DialogDescription className="text-base leading-relaxed text-slate-text">
                {service.description}
              </DialogDescription>
              <Button
                variant="brand"
                size="lg"
                className="mt-2 w-full sm:w-auto sm:self-start"
                onClick={book}
              >
                <CalendarCheckIcon aria-hidden="true" />
                {servicesSection.dialogCta}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default ServicesDialog;
