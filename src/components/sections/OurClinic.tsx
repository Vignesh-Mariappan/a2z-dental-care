/**
 * Our clinic (server component with scroll animations). While flags.gallery is false (or no real photos exist) this is
 * a teaser with the dental-chair illustration; the bento gallery + lightbox is behind the flag.
 * Scroll animations added with GSAP for smooth fade + slide on scroll.
 */
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { MapPin } from "lucide-react";
import { ourClinic } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { Button } from "@/components/ui/button";

gsap.registerPlugin(ScrollTrigger);

export default async function OurClinic() {
  // Build-time flag (inlined by next.config compiler.define): with the flag off the import is removed.
  const OurClinicGallery =
    process.env.A2Z_FLAG_GALLERY === "true" ? (await import("./OurClinicGallery")).default : null;
  const showGallery = OurClinicGallery !== null && ourClinic.gallery.length > 0;

  return <OurClinicContent OurClinicGallery={OurClinicGallery} showGallery={showGallery} />;
}

function OurClinicContent({
  OurClinicGallery,
  showGallery,
}: {
  OurClinicGallery: any;
  showGallery: boolean;
}) {
  const contentRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!contentRef.current || !imageRef.current) return;

    const ctx = gsap.context(() => {
      // Animate the left content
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

      // Animate the right image with slight delay
      gsap.fromTo(
        imageRef.current,
        {
          y: 60,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          delay: 0.15,
          ease: "back.out(1.3)",
          scrollTrigger: {
            trigger: imageRef.current!,
            start: "top 80%",
            end: "top 50%",
          },
        }
      );
    }, [contentRef, imageRef]);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id={ourClinic.id}
      aria-labelledby={`${ourClinic.id}-heading`}
      className="container-site scroll-mt-20 section-y"
    >
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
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

        {!showGallery && (
          <div ref={imageRef}>
            <Reveal delay={0.1}>
              <div className="noise relative overflow-hidden rounded-[2rem] p-6 glass sm:p-10">
                <div className="absolute inset-0 -z-10 bg-aurora opacity-60" aria-hidden="true" />
                {/* eslint-disable-next-line @next/next/no-img-element -- SVG illustration */}
                <img
                  src={ourClinic.illustration}
                  alt={ourClinic.illustrationAlt}
                  width={640}
                  height={480}
                  loading="lazy"
                  decoding="async"
                  className="mx-auto h-auto w-full max-w-lg"
                />
              </div>
            </Reveal>
          </div>
        )}
      </div>

      {showGallery && OurClinicGallery && (
        <div className="mt-12">
          <OurClinicGallery />
        </div>
      )}
    </section>
  );
}
