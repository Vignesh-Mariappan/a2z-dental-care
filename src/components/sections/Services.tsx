"use client";
/**
 * Services (owner: sections-a): the centrepiece.
 *  - Section header above a plain responsive grid of the 9 treatment cards:
 *    1 column on mobile, 2 at sm/md, 3 at lg+. The page scrolls normally (no pinning,
 *    no horizontal movement at any breakpoint).
 *  - Cards rise in on reveal via the shared <Reveal> primitive (visible in static HTML,
 *    nothing hidden or animated under reduced motion).
 * Each card opens <ServicesDialog>; "Book this treatment" → requestBooking(id).
 */
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { services, servicesSection } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { ServicesCard } from "./ServicesCard";

// Radix Dialog stack loads on first card interaction, not in the initial bundle.
const loadDialog = () => import("./ServicesDialog");
const ServicesDialog = dynamic(loadDialog, { ssr: false });
const preloadDialog = () => {
  void loadDialog();
};

export default function Services() {
  const [openId, setOpenId] = useState<string | null>(null);
  const [dialogLoaded, setDialogLoaded] = useState(false);
  const openerRef = useRef<HTMLElement | null>(null);

  const selected = services.find((s) => s.id === openId) ?? null;

  return (
    <section
      id={servicesSection.id}
      aria-labelledby={`${servicesSection.id}-heading`}
      className="noise relative overflow-clip bg-ink text-white"
    >
      {/* Ambient glows */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 -left-32 size-[32rem] rounded-full bg-brand-blue/30 blur-3xl" />
        <div className="absolute -right-32 -bottom-40 size-[30rem] rounded-full bg-teal/20 blur-3xl" />
        <div className="absolute inset-0 bg-dot-grid [mask-image:radial-gradient(70%_60%_at_50%_40%,#000,transparent)] opacity-25" />
      </div>

      <div className="relative container-site section-y">
        <div className="mb-10 max-w-2xl lg:mb-12">
          <p className="eyebrow text-aqua!">{servicesSection.eyebrow}</p>
          <SplitHeading
            id={`${servicesSection.id}-heading`}
            className="mt-3 text-h2 font-extrabold"
          >
            {servicesSection.heading}
          </SplitHeading>
          <p className="mt-5 max-w-md text-lead text-white/80">{servicesSection.intro}</p>
        </div>

        <Reveal
          as="ul"
          stagger={0.06}
          aria-label={servicesSection.heading}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6"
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
        </Reveal>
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
