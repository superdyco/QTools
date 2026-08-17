"use client";

import Link from "next/link";
import { useToast } from "@/components/feedback/ToastProvider";
import { buttonClasses } from "@/components/ui/Button";
import { getToolBySlug } from "@/config/tools";
import type { Detection, DetectionAction } from "@/lib/detect";

/**
 * One suggested action.
 *
 * Shipped tools navigate; everything else answers with a toast. Note the copy
 * differs from the homepage grid on purpose — the grid names the tool
 * (「「JWT Decoder」規劃中」) because you clicked that tool by name, whereas here
 * you clicked an intent ("解碼 JWT"), so the prototype says only 「此工具規劃中」.
 */
function ActionChip({
  action,
  primary,
}: {
  action: DetectionAction;
  primary: boolean;
}) {
  const { toast } = useToast();
  const tool = getToolBySlug(action.toolSlug);
  const className = buttonClasses({
    variant: primary ? "primary" : "secondary",
    size: "md",
  });

  if (tool?.status === "available") {
    return (
      <Link href={`/tools/${tool.slug}`} className={className}>
        {action.label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toast("此工具規劃中")}
      className={className}
    >
      {action.label}
    </button>
  );
}

/**
 * What we think the pasted content is, plus the tools that apply.
 * Appears directly under the paste box once anything is detected.
 */
export function DetectionPanel({ detection }: { detection: Detection }) {
  return (
    <div className="mt-4 animate-[rise_0.18s_ease-out]">
      {/* The prototype does not wrap this row; a long filename would overflow
          on a narrow screen, so we allow it to break. */}
      <div className="mb-[10px] flex flex-wrap items-center gap-2">
        <span className="text-[12.5px] text-ink-2">偵測到</span>
        <span className="rounded-[7px] bg-accent-soft px-2 py-[3px] font-mono text-[12px] font-medium text-accent">
          {detection.label}
        </span>
        <span className="min-w-0 truncate text-[12.5px] text-ink-3">
          {detection.hint}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        {detection.actions.map((action, index) => (
          <ActionChip
            key={action.label}
            action={action}
            primary={index === 0}
          />
        ))}
      </div>
    </div>
  );
}
