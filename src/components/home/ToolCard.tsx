"use client";

import Link from "next/link";
import { useToast } from "@/components/feedback/ToastProvider";
import { IconBadge } from "@/components/ui/IconBadge";
import type { ToolDefinition } from "@/types/tool";

const ROW =
  "flex w-full cursor-pointer items-center gap-[11px] rounded-[12px] border border-transparent px-[10px] py-[9px] text-left transition-colors hover:border-line hover:bg-surface hover:shadow-card";

function CardBody({ tool }: { tool: ToolDefinition }) {
  const planned = tool.status === "planned";
  return (
    <>
      <IconBadge icon={tool.icon} muted={planned} />
      <span className="flex min-w-0 flex-col gap-px">
        <span className="text-[14px] font-medium tracking-[-0.01em] text-ink">
          {tool.name}
        </span>
        <span className="overflow-hidden text-[12.5px] text-ellipsis whitespace-nowrap text-ink-3">
          {tool.description}
        </span>
      </span>
    </>
  );
}

/**
 * One row in the homepage grid.
 *
 * Available tools navigate; planned ones stay clickable and answer with a
 * toast. That is deliberate in the prototype — the grid doubles as the public
 * roadmap, so unbuilt tools are shown muted rather than hidden.
 */
export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const { toast } = useToast();

  if (tool.status === "available") {
    return (
      <Link href={`/tools/${tool.slug}`} className={ROW}>
        <CardBody tool={tool} />
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toast(`「${tool.name}」規劃中`)}
      className={ROW}
    >
      <CardBody tool={tool} />
    </button>
  );
}
