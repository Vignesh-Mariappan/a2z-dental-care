/** Gradient-ring monogram avatar. No photos until the clinic supplies real ones. */
import { cn } from "@/lib/utils";

const RINGS = [
  "bg-[conic-gradient(from_200deg,#2e7dbe,#5db6e8,#00c2cb,#2e7dbe)]",
  "bg-[conic-gradient(from_120deg,#3c9c58,#5cc27a,#5db6e8,#3c9c58)]",
  "bg-[conic-gradient(from_300deg,#1d67a5,#00c2cb,#5cc27a,#1d67a5)]",
];

export default function DoctorsAvatar({
  initials,
  variant = 0,
  size = "md",
}: {
  initials: string;
  variant?: number;
  size?: "md" | "lg";
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "grid shrink-0 place-items-center rounded-full p-[3px] shadow-glow",
        RINGS[variant % RINGS.length],
        size === "lg" ? "size-28 sm:size-36" : "size-20",
      )}
    >
      <div className="grid size-full place-items-center rounded-full bg-white">
        <span
          className={cn(
            "text-gradient-brand font-display font-bold tracking-tight",
            size === "lg" ? "text-4xl sm:text-5xl" : "text-2xl",
          )}
        >
          {initials}
        </span>
      </div>
    </div>
  );
}
