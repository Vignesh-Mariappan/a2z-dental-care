"use client";
/**
 * Google Maps behind a click-to-load facade: a static preview is rendered, and no iframe
 * (and no connection to Google) exists until the user clicks.
 */
import { useState } from "react";
import { MapPin } from "lucide-react";
import { clinic, contact } from "@/content/site";
import { Button } from "@/components/ui/button";

export default function ContactMap() {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-white/70 bg-pearl shadow-glass lg:aspect-auto lg:h-full lg:min-h-96">
      {loaded ? (
        <iframe
          src={clinic.maps.embedUrl}
          title={contact.map.title}
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          // Lenis disables iframe pointer events while smooth-scrolling; the map must stay draggable.
          style={{ pointerEvents: "auto" }}
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <>
          {/* Static preview: abstract street map, no third-party request. */}
          <svg
            aria-hidden="true"
            viewBox="0 0 400 300"
            preserveAspectRatio="xMidYMid slice"
            className="absolute inset-0 size-full"
          >
            <rect width="400" height="300" fill="var(--color-pearl)" />
            <g fill="none" stroke="#fff" strokeLinecap="round">
              <path d="M-10 210 C 80 190 160 170 230 140 S 350 80 420 60" strokeWidth="14" />
              <path d="M120 -10 L 150 310" strokeWidth="9" />
              <path d="M-10 90 L 420 130" strokeWidth="7" />
              <path d="M280 -10 C 270 80 300 200 330 310" strokeWidth="7" />
            </g>
            <g fill="none" stroke="var(--color-aqua)" strokeOpacity="0.35" strokeWidth="2">
              <path d="M-10 210 C 80 190 160 170 230 140 S 350 80 420 60" />
            </g>
            <circle cx="60" cy="240" r="34" fill="var(--color-pearl-mint)" />
            <rect x="300" y="190" width="70" height="50" rx="10" fill="var(--color-pearl-pink)" />
          </svg>
          <div
            className="absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-brand-blue-700"
            aria-hidden="true"
          >
            <MapPin className="size-12 fill-white drop-shadow-lg" strokeWidth={1.75} />
          </div>
          <div className="absolute inset-x-0 bottom-0 flex flex-col items-center gap-2 bg-gradient-to-t from-white/95 via-white/80 to-transparent p-4 pt-12 text-center">
            <Button type="button" variant="brand" onClick={() => setLoaded(true)}>
              <MapPin aria-hidden="true" />
              {contact.map.loadLabel}
            </Button>
            <p className="text-xs text-slate-text">{contact.map.note}</p>
          </div>
        </>
      )}
    </div>
  );
}
