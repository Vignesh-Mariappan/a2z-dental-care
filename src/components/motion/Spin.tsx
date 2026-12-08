import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export function Spin({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...props} className={cn("motion-safe:animate-[spin_8s_linear_infinite]", className)} />
  );
}
