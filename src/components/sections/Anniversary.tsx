/**
 * Anniversary band (owner: sections-a). Server component, placed directly below the hero.
 * Celebrates the clinic's completed years (`anniversary.years` in site.ts). Only the dial,
 * the heading split and the copy reveal hydrate; everything is visible in the static HTML.
 * No invented facts: the only number is the years the owner confirmed. "Since {year}" and the
 * JSON-LD foundingDate appear only once `anniversary.openedYear` is filled in.
 */
import { HeartIcon } from "lucide-react";
import { anniversary } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { AnniversaryDial } from "./AnniversaryDial";

export default function Anniversary() {
  const eyebrow =
    anniversary.openedYear !== null
      ? `Since ${anniversary.openedYear} · ${anniversary.eyebrow}`
      : anniversary.eyebrow;

  return (
    <section
      id={anniversary.id}
      aria-labelledby={`${anniversary.id}-heading`}
      className="relative isolate overflow-clip py-14 sm:py-20 lg:py-24"
    >
      {/* Decorative: glow orbs, dot grid and an outlined watermark numeral */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-1/4 -left-24 size-[24rem] rounded-full bg-aqua/25 blur-3xl" />
        <div className="absolute -right-16 bottom-0 size-[22rem] rounded-full bg-leaf-light/20 blur-3xl" />
        <div className="absolute inset-0 bg-dot-grid [mask-image:radial-gradient(55%_60%_at_50%_50%,#000,transparent)] opacity-60" />
      </div>

      <div className="container-site">
        <div className="relative overflow-clip rounded-5xl glass p-6 sm:p-10 lg:p-14">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-6 -bottom-24 font-display text-[22rem] leading-none font-extrabold text-transparent select-none [-webkit-text-stroke:2px_rgb(46_125_190/0.12)] max-lg:hidden"
          >
            {anniversary.years}
          </span>

          <div className="relative grid items-center gap-8 sm:gap-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-16">
            <AnniversaryDial
              years={anniversary.years}
              label={anniversary.yearsLabel}
              className="mx-auto w-56 sm:w-64 lg:w-80"
            />

            <div className="text-center lg:text-left">
              <Reveal>
                <p className="eyebrow">{eyebrow}</p>
              </Reveal>
              <SplitHeading
                id={`${anniversary.id}-heading`}
                className="mx-auto mt-3 max-w-[18em] text-h2 font-extrabold text-ink lg:mx-0"
              >
                {anniversary.heading}
              </SplitHeading>
              <Reveal stagger={0.12} delay={0.15}>
                <p className="mx-auto mt-5 max-w-xl text-lead text-ink-soft lg:mx-0">
                  {anniversary.body}
                </p>
                <p className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full glass px-4 py-2 font-display text-sm font-semibold text-ink">
                  <HeartIcon className="size-4 fill-signal text-signal" aria-hidden="true" />
                  {anniversary.signoff}
                </p>
              </Reveal>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
