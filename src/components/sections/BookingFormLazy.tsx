"use client";
/**
 * Defers the booking form's JS (react-hook-form + zod + resolver, ~tens of KB) until the section
 * is near the viewport, keeping the initial bundle inside the 180 KB budget.
 * The static HTML keeps a labelled placeholder plus the section's WhatsApp / call links, so a
 * visitor without JS can still book. Deep links (`#book?treatment=…`) and booking intents scroll
 * the section into view, which mounts the form; the form then reads the hash and pre-fills.
 */
import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { booking } from "@/content/site";

const BookingForm = dynamic(() => import("./BookingForm"), {
  loading: () => <FormShell busy />,
});

function FormShell({ busy = false }: { busy?: boolean }) {
  return (
    <div
      aria-busy={busy}
      className="min-h-[34rem] rounded-3xl p-6 glass sm:p-8"
      role="group"
      aria-labelledby={`${booking.id}-heading`}
    >
      <p className="text-slate-text">{booking.intro}</p>
    </div>
  );
}

export default function BookingFormLazy() {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      // Rare: no IO support → mount via a microtask-free timer so we never call setState synchronously.
      const id = window.setTimeout(() => setReady(true), 0);
      return () => window.clearTimeout(id);
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          io.disconnect();
        }
      },
      { rootMargin: "800px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return <div ref={ref}>{ready ? <BookingForm /> : <FormShell />}</div>;
}
