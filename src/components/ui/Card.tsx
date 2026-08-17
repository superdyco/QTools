import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * The prototype's standard panel: white surface, hairline border, 16px radius
 * and the shared two-layer shadow.
 */
export function Card({
  className,
  ...props
}: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-[16px] border border-line bg-surface shadow-card",
        className,
      )}
      {...props}
    />
  );
}
