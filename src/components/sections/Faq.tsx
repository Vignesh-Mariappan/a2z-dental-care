/**
 * FAQ (server component with scroll animations). Native <details name="faq"> gives exclusive-open behaviour
 * and keeps every answer in the static HTML (closed content is hidden natively, no CLS) for
 * crawlers and FAQPage schema. Height animation is CSS-only and progressive: browsers without
 * ::details-content / interpolate-size simply toggle. Scroll animations added with GSAP for smooth fade + slide.
 */
"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown } from "lucide-react";
import { faq, faqSection } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";

gsap.registerPlugin(ScrollTrigger);

export default function Faq() {
  const faqItemsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!faqItemsRef.current) return;

    const items = faqItemsRef.current.querySelectorAll("details");
    if (items.length === 0) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        items,
        {
          y: 40,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.08,
          ease: "power3.out",
          scrollTrigger: {
            trigger: faqItemsRef.current!,
            start: "top 80%",
            end: "top 30%",
            markers: false,
          },
        }
      );
    }, faqItemsRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id={faqSection.id}
      aria-labelledby={`${faqSection.id}-heading`}
      className="container-site scroll-mt-20 section-y"
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] lg:gap-14">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <p className="eyebrow">{faqSection.eyebrow}</p>
          <h2 id={`${faqSection.id}-heading`} className="mt-3 text-h2 font-bold text-ink">
            {faqSection.heading}
          </h2>
        </Reveal>

        <div ref={faqItemsRef} className="space-y-3">
          {faq.map((item) => (
            <details
              key={item.id}
              name="faq"
              className="group rounded-2xl px-5 glass [interpolate-size:allow-keywords] [&::details-content]:h-0 [&::details-content]:overflow-hidden [&::details-content]:transition-[height,content-visibility] [&::details-content]:transition-discrete [&::details-content]:duration-300 open:[&::details-content]:h-auto motion-reduce:[&::details-content]:transition-none"
            >
              <summary className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-4 rounded-md py-4 text-left font-display text-base font-semibold text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden">
                {item.question}
                <ChevronDown
                  className="mt-0.5 size-4 shrink-0 text-slate-text transition-transform duration-200 group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <p className="pb-4 text-base leading-relaxed text-slate-text">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
