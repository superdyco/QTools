import { cn } from "@/lib/cn";
import type { ToolTag } from "@/types/tool";

/**
 * The badge row under a tool title.
 *
 * `local` is the privacy badge (「🔒 本地處理」) and deliberately uses the
 * success palette — the prototype treats "runs in your browser" as a promise
 * worth highlighting, not a neutral fact.
 */
export function Tag({ label, variant = "default" }: ToolTag) {
  return (
    <span
      className={cn(
        "rounded-[7px] border px-[9px] py-[3px] font-mono text-[11.5px] whitespace-nowrap",
        variant === "local"
          ? "border-transparent bg-ok-soft text-ok"
          : "border-line text-ink-2",
      )}
    >
      {label}
    </span>
  );
}

export function TagList({ tags }: { tags: ToolTag[] }) {
  return (
    <div className="flex flex-wrap gap-[6px]">
      {tags.map((tag) => (
        <Tag key={tag.label} {...tag} />
      ))}
    </div>
  );
}
