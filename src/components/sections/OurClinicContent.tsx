"use client";
/**
 * OurClinicContent: Client component with scroll animations for the content section.
 */
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MapPin } from "lucide-react";
import { ourClinic } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";

gsap.registerPlugin(ScrollTrigger);

export default function OurClinicContent() {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!contentRef.current) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        contentRef.current,
        {
          y: 50,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: "back.out(1.3)",
          scrollTrigger: {
            trigger: contentRef.current!,
            start: "top 80%",
            end: "top 50%",
          },
        }
      );
    }, contentRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={contentRef}>
      <Reveal>
        <p className="eyebrow">{ourClinic.eyebrow}</p>
        <h2 id={`${ourClinic.id}-heading`} className="mt-3 text-h2 font-bold text-ink">
          {ourClinic.heading}
        </h2>
        <p className="mt-4 max-w-xl text-lead text-slate-text">{ourClinic.teaser}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {ourClinic.chips.map((chip) => (
            <li
              key={chip}
              className="rounded-full border border-brand-blue/25 bg-white/80 px-4 py-2 text-sm font-semibold text-brand-blue-700"
            >
              {chip}
            </li>
          ))}
        </ul>
        <div className="mt-8">
          <Button asChild variant="brand" size="lg">
            <a href={ourClinic.cta.href}>
              <MapPin aria-hidden="true" />
              {ourClinic.cta.label}
            </a>
          </Button>
        </div>
      </Reveal>
    </div>
  );
}
