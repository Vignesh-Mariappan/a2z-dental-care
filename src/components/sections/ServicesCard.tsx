"use client";
/**
 * One treatment card (owner: sections-a). The whole card is the hit area of its "Learn more"
 * button (stretched ::after), which opens the dialog. Illustration is a brand SVG; the three
 * lifestyle photos (Kids Dentistry / Implants / Invisalign) appear as small accent tiles.
 */
import { ArrowRightIcon } from "lucide-react";
import { servicesSection, type Service } from "@/content/site";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";

export interface ServicesCardProps {
  service: Service;
  index: number;
  onOpen: (id: Service["id"], trigger: HTMLElement) => void;
  /** Pointer / focus / touch intent: preload the dialog module. */
  onIntent?: () => void;
}

export function ServicesCard({ service, index, onOpen, onIntent }: ServicesCardProps) {
  const num = String(index + 1).padStart(2, "0");
  return (
    <li
      data-svc-card
      className="group/card relative flex w-[78vw] max-w-[22rem] shrink-0 snap-start scroll-ml-5 flex-col overflow-hidden rounded-4xl text-white glass-dark transition-transform duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1.5 sm:w-[21rem] lg:w-[23rem] lg:reduced-motion:w-auto lg:reduced-motion:max-w-none"
    >
      <div className="relative m-2.5 aspect-[4/3] overflow-hidden rounded-3xl bg-[image:var(--gradient-pearl)]">
        {/* eslint-disable-next-line @next/next/no-img-element -- static brand SVG illustration */}
        <img
          src={service.illustration}
          alt=""
          width={480}
          height={360}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-contain p-3 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover/card:scale-105"
        />
        {service.accentPhoto && (
          <div className="absolute top-3 right-3 size-20 overflow-hidden rounded-2xl shadow-lg ring-[3px] ring-white">
            <ResponsiveImage
              name={service.accentPhoto.name}
              alt={service.accentPhoto.alt}
              sizes="96px"
              className="h-full"
              style={{ aspectRatio: "auto" }}
            />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6 pt-3">
        <span
          aria-hidden="true"
          className="font-display text-5xl leading-none font-extrabold text-white/15"
        >
          {num}
        </span>
        <h3 className="mt-3 text-h3 font-bold">{service.name}</h3>
        <p className="mt-2 text-base text-white/80">{service.summary}</p>
        <button
          type="button"
          onClick={(e) => onOpen(service.id, e.currentTarget)}
          onPointerEnter={onIntent}
          onFocus={onIntent}
          onTouchStart={onIntent}
          aria-haspopup="dialog"
          className="mt-auto inline-flex min-h-11 items-center gap-2 self-start pt-5 font-display text-sm font-semibold text-aqua after:absolute after:inset-0 after:content-[''] focus-visible:outline-aqua"
        >
          {servicesSection.cardCta}
          <span className="sr-only"> about {service.name}</span>
          <ArrowRightIcon
            className="size-4 transition-transform duration-300 group-hover/card:translate-x-1"
            aria-hidden="true"
          />
        </button>
      </div>
    </li>
  );
}

export default ServicesCard;
