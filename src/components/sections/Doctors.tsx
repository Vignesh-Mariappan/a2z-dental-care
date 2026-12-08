/**
 * Doctors (server component): featured Dr. Mareeswari card, then a filterable grid of 7.
 * Monogram avatars only: no photos, no invented qualifications.
 */
import { Award } from "lucide-react";
import { doctors, doctorsSection, nav, trust } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";
import DoctorsAvatar from "./DoctorsAvatar";
import DoctorsGrid from "./DoctorsGrid";

export default function Doctors() {
  const featured = doctors.find((d) => d.featured);

  return (
    <section
      id={doctorsSection.id}
      aria-labelledby={`${doctorsSection.id}-heading`}
      className="container-site scroll-mt-20 section-y"
    >
      <Reveal className="max-w-2xl">
        <p className="eyebrow">{doctorsSection.eyebrow}</p>
        <h2 id={`${doctorsSection.id}-heading`} className="mt-3 text-h2 font-bold text-ink">
          {doctorsSection.heading}
        </h2>
        <p className="mt-4 text-lead text-slate-text">{doctorsSection.intro}</p>
      </Reveal>

      {featured && (
        <Reveal className="mt-10">
          <article className="noise relative overflow-hidden rounded-[2rem] p-6 glass sm:p-10">
            <div className="absolute inset-0 -z-10 bg-aurora opacity-60" aria-hidden="true" />
            <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
              <DoctorsAvatar initials={featured.initials} size="lg" />
              <div>
                <p className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-3 py-1 text-xs font-bold tracking-wide text-brand-blue-700 uppercase">
                  <Award className="size-3.5" aria-hidden="true" />
                  {doctorsSection.featuredBadge}
                </p>
                <h3 className="mt-3 font-display text-3xl font-bold text-ink sm:text-4xl">
                  {featured.name}
                </h3>
                <p className="mt-1 text-lg font-semibold text-teal-ink">{featured.specialty}</p>
                <ul className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                  {featured.qualifications && (
                    <li className="rounded-full bg-white/80 px-3 py-1 text-sm font-semibold text-ink">
                      {featured.qualifications}
                    </li>
                  )}
                  <li className="rounded-full bg-white/80 px-3 py-1 text-sm font-semibold text-ink">
                    {trust.experience.label} {doctorsSection.experienceLabel}
                  </li>
                </ul>
                <div className="mt-6">
                  <Button asChild variant="brand">
                    <a href={nav.cta.href}>{nav.cta.label}</a>
                  </Button>
                </div>
              </div>
            </div>
          </article>
        </Reveal>
      )}

      <div className="mt-10">
        <DoctorsGrid />
      </div>
    </section>
  );
}
