import { cn } from "@/lib/cn";

/**
 * The 32px glyph square in front of a tool name.
 *
 * Muted styling marks a tool as not built yet — the prototype keeps planned
 * tools visible and clickable rather than hiding them, so the roadmap is part
 * of the homepage.
 */
export function IconBadge({
  icon,
  muted = false,
}: {
  icon: string;
  muted?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex h-8 w-8 flex-none items-center justify-center rounded-[9px] border border-line font-mono text-[12px]",
        muted ? "bg-surface-2 text-ink-2" : "bg-accent-soft text-accent",
      )}
    >
      {icon}
    </span>
  );
}
