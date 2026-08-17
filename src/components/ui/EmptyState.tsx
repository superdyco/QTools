import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/**
 * The dashed placeholder box used for drop zones and not-yet-populated panels.
 * Rendered as a <button> when interactive, plain <div> otherwise.
 */
export interface EmptyStateProps {
  icon?: string;
  title: string;
  hint?: ReactNode;
  onClick?: () => void;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  hint,
  onClick,
  className,
}: EmptyStateProps) {
  const body = (
    <>
      {icon ? (
        <span aria-hidden className="font-mono text-[20px] text-ink-3">
          {icon}
        </span>
      ) : null}
      <span className="text-[16px] font-semibold text-ink">{title}</span>
      {hint ? <span className="text-[13.5px] text-ink-2">{hint}</span> : null}
    </>
  );

  const shared = cn(
    "flex w-full flex-col items-center gap-2 rounded-[18px] border-[1.5px] border-dashed border-line-2 bg-surface px-6 py-[66px] text-center",
    className,
  );

  if (!onClick) return <div className={shared}>{body}</div>;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        shared,
        "cursor-pointer transition-colors hover:border-accent hover:bg-accent-soft",
      )}
    >
      {body}
    </button>
  );
}
