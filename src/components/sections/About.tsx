/**
 * About (owner: sections-a). Server component; AboutMotion hydrates the scroll text reveal and
 * the photo parallax. Split layout: copy left, `about-care` photo right.
 */
import { CheckIcon } from "lucide-react";
import { about } from "@/content/site";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { Reveal } from "@/components/motion/Reveal";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { AboutMotion } from "./AboutMotion";

export default function About() {
  return (
    <section
      id={about.id}
      aria-labelledby={`${about.id}-heading`}
      className="relative overflow-clip section-y"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/4 -right-24 size-[26rem] rounded-full bg-aqua/20 blur-3xl"
      />
      <AboutMotion className="relative container-site grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <p className="eyebrow">{about.eyebrow}</p>
          <SplitHeading id={`${about.id}-heading`} className="mt-3 text-h2 font-extrabold text-ink">
            {about.heading}
          </SplitHeading>
          <div className="mt-6 space-y-5">
            {about.paragraphs.map((p) => (
              <p key={p} data-about-words className="text-lead text-ink-soft">
                {p}
              </p>
            ))}
          </div>
          <Reveal as="ul" stagger={0.08} className="mt-8 flex flex-wrap gap-3">
            {about.highlights.map((h) => (
              <li
                key={h}
                className="inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 font-display text-sm font-semibold text-ink glass"
              >
                <span className="grid size-5 place-items-center rounded-full bg-leaf-ink text-white">
                  <CheckIcon className="size-3" aria-hidden="true" />
                </span>
                {h}
              </li>
            ))}
          </Reveal>
        </div>

        <div className="relative">
          <div
            aria-hidden="true"
            className="absolute -inset-3 -z-10 rounded-[2.75rem] bg-[image:var(--gradient-brand)] opacity-25 blur-xl"
          />
          <div className="photo-grade art-frame relative aspect-[4/5] overflow-hidden rounded-5xl sm:aspect-[3/2] lg:aspect-[4/5]">
            <div data-about-parallax className="h-full scale-[1.16] will-change-transform">
              <ResponsiveImage
                name={about.photo.name}
                alt={about.photo.alt}
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="h-full"
                style={{ aspectRatio: "auto" }}
              />
            </div>
          </div>
        </div>
      </AboutMotion>
    </section>
  );
}
