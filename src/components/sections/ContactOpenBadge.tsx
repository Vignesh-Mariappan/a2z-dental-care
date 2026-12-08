"use client";
/**
 * Live "Open now / Closed" badge. The server render (and first client render) shows the static
 * hours text; the live IST status is computed after mount and refreshed every minute.
 */
import { useMemo, useSyncExternalStore } from "react";
import { Clock } from "lucide-react";
import { hours } from "@/content/site";
import { getOpenStatus, type OpenStatus } from "@/lib/hours";
import { cn } from "@/lib/utils";

const MINUTE = 60_000;

function subscribeMinute(cb: () => void) {
  const id = window.setInterval(cb, MINUTE);
  return () => window.clearInterval(id);
}
/** Stable between ticks (floored to the minute) so useSyncExternalStore does not loop. */
const getMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE;

/** Current IST open status, or null until hydrated. */
export function useOpenStatus(): OpenStatus | null {
  const minute = useSyncExternalStore(subscribeMinute, getMinute, () => null);
  return useMemo(() => (minute === null ? null : getOpenStatus(new Date(minute))), [minute]);
}

export default function ContactOpenBadge({ className }: { className?: string }) {
  const status = useOpenStatus();
  const state = status?.state ?? "pending";

  return (
    <p
      className={cn(
        "inline-flex min-h-9 items-center gap-2.5 rounded-full border px-4 py-1.5 text-sm font-semibold",
        state === "open" && "border-leaf/40 bg-pearl-mint text-leaf-ink",
        state === "closed" && "border-signal/30 bg-signal-soft text-signal",
        (state === "unknown" || state === "pending") &&
          "border-brand-blue/25 bg-pearl text-brand-blue-700",
        className,
      )}
    >
      {state === "open" || state === "closed" ? (
        <span className="relative flex size-2.5" aria-hidden="true">
          {state === "open" && (
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-leaf opacity-60 motion-reduce:hidden" />
          )}
          <span
            className={cn(
              "relative inline-flex size-2.5 rounded-full",
              state === "open" ? "bg-leaf-ink" : "bg-signal",
            )}
          />
        </span>
      ) : (
        <Clock className="size-4" aria-hidden="true" />
      )}
      {/* Text always carries the meaning (never colour alone). */}
      <span>{status ? status.label : hours.display}</span>
    </p>
  );
}
