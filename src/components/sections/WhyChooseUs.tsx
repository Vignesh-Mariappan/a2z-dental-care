/**
 * Why choose us (owner: sections-a). Server component: 6-card bento. The cards hydrate
 * individually (tilt, spotlight, icon draw-in). The "Budget-friendly" card is highlighted.
 * Scroll animations added with GSAP ScrollTrigger for buttery smooth fade + slide on scroll.
 */
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { whyChooseUs } from "@/content/site";
import { SplitHeading } from "@/components/motion/SplitHeading";
import { WhyChooseUsCard } from "./WhyChooseUsCard";

gsap.registerPlugin(ScrollTrigger);

/** Keyframes for the animated icons. Reduced motion is covered by the global safety net. */
const ICON_CSS = `
.wcu-stroke{stroke-dasharray:1;stroke-dashoffset:0}
[data-play="true"] .wcu-stroke{animation:wcu-draw 1.1s cubic-bezier(.16,1,.3,1) both}
[data-play="true"] .wcu-delay-1{animation-delay:.25s}
[data-play="true"] .wcu-delay-2{animation-delay:.5s}
@keyframes wcu-draw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
@keyframes wcu-beat{0%,100%{transform:scale(1)}40%{transform:scale(1.14)}}
@keyframes wcu-scan{0%,100%{transform:translateY(-9px)}50%{transform:translateY(9px)}}
@keyframes wcu-spin{to{transform:rotate(360deg)}}
.group:hover .wcu-heart{animation:wcu-beat 1s ease-in-out infinite}
.group:hover .wcu-scanline{animation:wcu-scan 1.4s ease-in-out infinite}
.group:hover .wcu-hand-min{animation:wcu-spin 3s linear infinite}
.group:hover .wcu-hand-hour{animation:wcu-spin 18s linear infinite}
`;

/** lg bento placement per card id (DOM order stays the reading order). */
const placement: Record<string, string> = {
  specialists: "lg:col-start-1 lg:row-start-1",
  technology: "lg:col-start-2 lg:row-start-1",
  team: "lg:col-start-1 lg:row-start-2",
  sedation: "lg:col-start-2 lg:row-start-2",
  budget:
    "md:col-span-2 lg:col-span-1 lg:col-start-3 lg:row-span-2 lg:row-start-1 lg:flex lg:flex-col lg:justify-end",
  "on-time": "md:col-span-2 lg:col-span-3 lg:row-start-3",
};

export default function WhyChooseUs() {
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!gridRef.current) return;

    const cards = gridRef.current.querySelectorAll("[data-wcu-card]");
    if (cards.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        {
          y: 60,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.75,
          stagger: 0.12,
          ease: "back.out(1.3)",
          scrollTrigger: {
            trigger: gridRef.current!,
            start: "top 80%",
            end: "top 30%",
            markers: false,
          },
        },
      );
    }, gridRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id={whyChooseUs.id}
      aria-labelledby={`${whyChooseUs.id}-heading`}
      className="relative isolate overflow-clip section-y"
    >
      <style>{ICON_CSS}</style>
      {/* Soft colour behind the grid so the glass cards read as glass; the page wallpaper shows through. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute top-1/3 left-[8%] size-[26rem] rounded-full bg-aqua/25 blur-3xl" />
        <div className="absolute right-[6%] bottom-[10%] size-[24rem] rounded-full bg-leaf-light/20 blur-3xl" />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-dot-grid [mask-image:radial-gradient(60%_50%_at_50%_30%,#000,transparent)]"
      />
      <div className="relative container-site">
        <div className="mx-auto max-w-3xl text-center">
          <p className="eyebrow">{whyChooseUs.eyebrow}</p>
          <SplitHeading
            id={`${whyChooseUs.id}-heading`}
            className="mt-3 text-h2 font-extrabold text-ink"
          >
            {whyChooseUs.heading}
          </SplitHeading>
        </div>

        <div
          ref={gridRef}
          className="mt-12 grid gap-4 sm:gap-5 md:grid-cols-2 lg:grid-cols-3 lg:[perspective:1200px]"
        >
          {whyChooseUs.items.map((item) => (
            <div key={item.id} data-wcu-card>
              <WhyChooseUsCard
                icon={item.icon}
                title={item.title}
                body={item.body}
                highlight={item.highlight}
                className={placement[item.id]}
              >
                {item.highlight && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-6 -right-2 -z-10 font-display text-[11rem] leading-none font-extrabold text-white/10 select-none"
                  >
                    ₹
                  </span>
                )}
              </WhyChooseUsCard>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
