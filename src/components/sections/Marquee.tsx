"use client";
/**
 * Trust marquee (owner: sections-a). Two CSS-driven rows moving in opposite directions:
 * service names, and "Patients love" chips. Each row renders its items twice (the copy is
 * aria-hidden) and translates -50% for a seamless loop. Pauses on hover / focus and via a
 * visible pause button. Reduced motion: no animation, rows wrap as a static list.
 */
import { useState, type CSSProperties } from "react";
import { CheckIcon, PauseIcon, PlayIcon } from "lucide-react";
import { marquee, services, trust } from "@/content/site";
import { cn } from "@/lib/utils";

const EDGE_MASK = "[mask-image:linear-gradient(90deg,transparent,#000_7%,#000_93%,transparent)]";

interface RowProps {
  items: readonly string[];
  reverse?: boolean;
  paused: boolean;
  duration: number;
  label: string;
  renderItem: (text: string) => React.ReactNode;
}

function Row({ items, reverse, paused, duration, label, renderItem }: RowProps) {
  const set = (hidden: boolean) => (
    <ul
      aria-hidden={hidden || undefined}
      aria-label={hidden ? undefined : label}
      className={cn(
        "flex shrink-0 items-center gap-3 pr-3 reduced-motion:flex-wrap reduced-motion:justify-center reduced-motion:pr-0",
        hidden && "reduced-motion:hidden",
      )}
    >
      {items.map((t) => (
        <li key={t}>{renderItem(t)}</li>
      ))}
    </ul>
  );
  return (
    <div
      className={cn("group overflow-hidden py-2", EDGE_MASK, "reduced-motion:[mask-image:none]")}
    >
      <div
        style={{ "--marquee-duration": `${duration}s` } as CSSProperties}
        className={cn(
          "flex w-max will-change-transform group-focus-within:[animation-play-state:paused] group-hover:[animation-play-state:paused] reduced-motion:w-auto reduced-motion:animate-none",
          reverse ? "animate-marquee-reverse" : "animate-marquee",
          paused && "[animation-play-state:paused]",
        )}
      >
        {set(false)}
        {set(true)}
      </div>
    </div>
  );
}

export default function Marquee() {
  const [paused, setPaused] = useState(false);
  const serviceNames = services.map((s) => s.name);

  return (
    <section
      id={marquee.id}
      aria-labelledby={`${marquee.id}-heading`}
      className="relative overflow-clip py-10 sm:py-14"
    >
      <div className="container-site mb-4 flex items-center justify-between gap-4">
        <h2 id={`${marquee.id}-heading`} className="eyebrow">
          {marquee.heading}
        </h2>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-pressed={paused}
          aria-label={paused ? marquee.playLabel : marquee.pauseLabel}
          className="inline-flex tap-target items-center justify-center rounded-full text-brand-blue-900 glass transition-transform hover:scale-105 reduced-motion:hidden"
        >
          {paused ? (
            <PlayIcon className="size-4" aria-hidden="true" />
          ) : (
            <PauseIcon className="size-4" aria-hidden="true" />
          )}
        </button>
      </div>

      <div className="flex flex-col gap-4">
        <Row
          items={serviceNames}
          paused={paused}
          duration={48}
          label="Our treatments"
          renderItem={(name) => (
            <span className="inline-flex items-center gap-3 rounded-full px-6 py-3 font-display text-base font-semibold whitespace-nowrap text-brand-blue-900 glass">
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-[image:var(--gradient-brand)]"
              />
              {name}
            </span>
          )}
        />
        <p className="container-site font-display text-sm font-semibold text-leaf-ink">
          {marquee.patientsLoveLabel}
        </p>
        <Row
          items={trust.patientsLove}
          reverse
          paused={paused}
          duration={56}
          label={marquee.patientsLoveLabel}
          renderItem={(text) => (
            <span className="inline-flex items-center gap-2 rounded-full border border-leaf/25 bg-pearl-mint px-5 py-2.5 text-sm font-semibold whitespace-nowrap text-leaf-ink">
              <CheckIcon className="size-4" aria-hidden="true" />
              {text}
            </span>
          )}
        />
      </div>
    </section>
  );
}
