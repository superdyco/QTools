import Link from "next/link";
import type { ReactNode } from "react";
import { TagList } from "@/components/ui/Tag";
import { getToolTags } from "@/config/tools";
import type { ToolDefinition } from "@/types/tool";

/**
 * Shared chrome for every tool page: back link, title block, badge row.
 *
 * Each tool supplies only its own body, so the header stays identical across
 * all of them — the prototype rendered this section once and switched the body
 * on `state.view`.
 */
export function ToolPageLayout({
  tool,
  children,
}: {
  tool: ToolDefinition;
  children: ReactNode;
}) {
  return (
    <div className="pt-[28px]">
      <Link
        href="/"
        className="mb-5 inline-block text-[13px] whitespace-nowrap text-ink-2 hover:text-ink"
      >
        ← 所有工具
      </Link>
      <header className="mb-[26px]">
        <h1 className="mb-[6px] text-[clamp(24px,5vw,30px)] font-bold tracking-[-0.025em]">
          {tool.name}
        </h1>
        <p className="mb-[14px] text-[15px] text-ink-2">{tool.description}</p>
        <TagList tags={getToolTags(tool)} />
      </header>
      {children}
    </div>
  );
}
