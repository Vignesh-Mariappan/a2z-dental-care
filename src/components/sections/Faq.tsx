/**
 * FAQ. Native <details> keeps every answer in the static HTML (closed content is hidden natively,
 * no CLS) for crawlers and FAQPage schema, and works without JS (plain toggle).
 * With JS, summary clicks are intercepted and the height is animated with the Web Animations API,
 * so open/close is smooth in every browser (Safari and Firefox included), interruptible mid-way,
 * and only one item is open at a time (the previous one animates shut). Reduced motion: instant.
 * Scroll-in animation with GSAP (fade + slide), loaded lazily through useGsap.
 */
"use client";

import { useRef, type MouseEvent } from "react";
import { ChevronDown } from "lucide-react";
import { faq, faqSection } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { useGsap } from "@/components/motion/gsap";
import { prefersReducedMotion } from "@/components/motion/hooks";

const DURATION = 380; // ms
const EASING = "cubic-bezier(0.22, 1, 0.36, 1)"; // ease-out, settles softly

const running = new WeakMap<HTMLDetailsElement, Animation>();

/** Animates one <details> open or shut from wherever it is now (mid-animation included). */
function setOpen(el: HTMLDetailsElement, open: boolean) {
  const summary = el.querySelector("summary");
  if (!summary) return;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || typeof el.animate !== "function") {
    running.get(el)?.cancel();
    el.removeAttribute("data-closing");
    el.open = open;
    return;
  }
  const from = el.getBoundingClientRect().height; // includes any in-flight animation
  running.get(el)?.cancel();
  el.open = true; // the answer must be rendered to measure (and to stay visible while closing)
  const border = el.offsetHeight - el.clientHeight;
  const to = open ? el.offsetHeight : summary.offsetHeight + border;
  if (open) el.removeAttribute("data-closing");
  else el.setAttribute("data-closing", "");
  el.style.overflow = "hidden";
  const anim = el.animate(
    { height: [`${from}px`, `${to}px`] },
    { duration: DURATION, easing: EASING },
  );
  running.set(el, anim);
  anim.onfinish = () => {
    running.delete(el);
    el.style.overflow = "";
    if (!open) {
      el.open = false;
      el.removeAttribute("data-closing");
    }
  };
}

export default function Faq() {
  const faqItemsRef = useRef<HTMLDivElement>(null);

  useGsap(
    ({ gsap }) => {
      if (!faqItemsRef.current || prefersReducedMotion()) return;

      const items = faqItemsRef.current.querySelectorAll("details");
      if (items.length === 0) return;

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
        },
      );
    },
    [],
    faqItemsRef,
  );

  const onSummaryClick = (e: MouseEvent<HTMLElement>) => {
    const el = e.currentTarget.parentElement;
    if (!(el instanceof HTMLDetailsElement)) return;
    e.preventDefault();
    const opening = !el.open || el.hasAttribute("data-closing");
    if (opening) {
      faqItemsRef.current?.querySelectorAll("details").forEach((other) => {
        if (other !== el && other.open && !other.hasAttribute("data-closing"))
          setOpen(other, false);
      });
    }
    setOpen(el, opening);
  };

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
            <details key={item.id} className="group rounded-2xl glass px-5">
              <summary
                onClick={onSummaryClick}
                className="flex min-h-11 cursor-pointer list-none items-start justify-between gap-4 rounded-md py-4 text-left font-display text-base font-semibold text-ink outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&::-webkit-details-marker]:hidden"
              >
                {item.question}
                <ChevronDown
                  className="mt-0.5 size-4 shrink-0 text-slate-text transition-transform duration-300 ease-out group-[[open]:not([data-closing])]:rotate-180 motion-reduce:transition-none"
                  aria-hidden="true"
                />
              </summary>
              <p className="pb-4 text-base leading-relaxed text-slate-text transition-opacity duration-300 group-data-closing:opacity-0 motion-reduce:transition-none">
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
