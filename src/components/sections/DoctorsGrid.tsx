"use client";
/**
 * Specialty filter chips + doctor grid (client island) with scroll animations.
 * All doctors are rendered in the static HTML ("All" is the default), so content is crawlable before JS.
 * Scroll animations added with GSAP for smooth fade + slide on scroll when filtering.
 */
import { useEffect, useId, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { doctors, doctorsSection, type DoctorSpecialtyFilter } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { cn } from "@/lib/utils";
import DoctorsAvatar from "./DoctorsAvatar";

gsap.registerPlugin(ScrollTrigger);

type Filter = DoctorSpecialtyFilter | "all";

const showing = (n: number) =>
  `${doctorsSection.showing.prefix} ${n} ${n === 1 ? doctorsSection.showing.one : doctorsSection.showing.other}`;

export default function DoctorsGrid() {
  const [filter, setFilter] = useState<Filter>("all");
  const [touched, setTouched] = useState(false);
  const labelId = useId();
  const gridRef = useRef<HTMLUListElement>(null);
  const team = doctors.filter((d) => !d.featured);
  const shown = filter === "all" ? team : team.filter((d) => d.filter === filter);

  useEffect(() => {
    if (!gridRef.current || !touched) return;

    const items = gridRef.current.querySelectorAll("li");
    if (items.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        {
          y: 50,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: "back.out(1.3)",
          scrollTrigger: {
            trigger: gridRef.current!,
            start: "top 80%",
            end: "top 30%",
            markers: false,
          },
        }
      );
    }, gridRef);

    return () => ctx.revert();
  }, [filter, touched]);

  return (
    <div>
      <div role="group" aria-labelledby={labelId} className="flex flex-wrap items-center gap-2">
        <span id={labelId} className="sr-only">
          {doctorsSection.filterLabel}
        </span>
        {doctorsSection.filters.map((f) => {
          const active = filter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              aria-pressed={active}
              onClick={() => {
                setTouched(true);
                setFilter(f.id);
              }}
              className={cn(
                "inline-flex tap-target items-center rounded-full border px-4 font-display text-sm font-semibold transition-colors",
                active
                  ? "border-brand-blue-700 bg-brand-blue-700 text-white"
                  : "border-brand-blue/30 bg-white/80 text-brand-blue-700 hover:bg-pearl",
              )}
            >
              {f.label}
            </button>
          );
        })}
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {showing(shown.length)}
      </p>

      <ul ref={gridRef} className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {shown.map((d, i) => (
          // `key` includes the filter so cards replay a short fade/scale-in when the filter changes
          // (CSS only; nothing is hidden in the initial static HTML).
          <li
            key={`${filter}-${d.id}`}
            className={cn(touched && "animate-in duration-300 fade-in-0 fill-mode-both zoom-in-95")}
            style={touched ? { animationDelay: `${Math.min(i, 7) * 40}ms` } : undefined}
          >
            <Reveal delay={Math.min(i, 5) * 0.06} className="h-full">
              <article className="flex h-full flex-col items-center rounded-3xl p-6 text-center glass transition-transform duration-300 hover:-translate-y-1">
                <DoctorsAvatar initials={d.initials} variant={i} />
                <h3 className="mt-4 font-display text-lg font-bold text-ink">{d.name}</h3>
                <p className="mt-1 text-sm font-medium text-teal-ink">{d.specialty}</p>
                {d.qualifications && (
                  <p className="mt-1 text-sm text-slate-text">{d.qualifications}</p>
                )}
              </article>
            </Reveal>
          </li>
        ))}
      </ul>
    </div>
  );
}
