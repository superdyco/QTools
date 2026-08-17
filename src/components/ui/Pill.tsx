"use client";

import { cn } from "@/lib/cn";

/**
 * A small single-select option button — output format, longest edge.
 * Selected pills use the soft accent fill rather than the solid one, so a row
 * of them stays quieter than a primary action.
 */
export function Pill({
  label,
  selected,
  disabled = false,
  title,
  onClick,
}: {
  label: string;
  selected: boolean;
  disabled?: boolean;
  title?: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={title}
      aria-pressed={selected}
      className={cn(
        "cursor-pointer rounded-[9px] border px-3 py-[7px] text-[13px] whitespace-nowrap transition-colors",
        selected
          ? "border-transparent bg-accent-soft font-semibold text-accent"
          : "border-line bg-surface-2 text-ink-2 hover:border-line-2",
        disabled && "cursor-not-allowed opacity-40 hover:border-line",
      )}
    >
      {label}
    </button>
  );
}
