import type { HTMLAttributes } from "react";
import { cn } from "@/lib/cn";

/**
 * Horizontal frame shared by the header bar and the main column:
 * 1240px max width with fluid gutters. The prototype has no media queries —
 * everything responsive is done with clamp() and intrinsic layout.
 *
 * Exported as a class string too, so semantic elements (<main>) can adopt the
 * frame without an extra wrapper div.
 */
export const PAGE_FRAME = "mx-auto w-full max-w-[1240px] px-[clamp(16px,4vw,24px)]";

export function Page({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cn(PAGE_FRAME, className)} {...props} />;
}
