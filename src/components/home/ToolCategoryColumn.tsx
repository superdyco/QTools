import { ToolCard } from "./ToolCard";
import type { CategorySection } from "@/types/tool";

export function ToolCategoryColumn({ category, tools }: CategorySection) {
  return (
    <div>
      <div className="mb-3 flex items-baseline gap-2 border-b border-line pb-[10px]">
        <h2 className="text-[13px] font-semibold tracking-[0.06em] uppercase">
          {category.name}
        </h2>
        <span className="font-mono text-[12px] text-ink-3">{tools.length}</span>
      </div>
      <div className="flex flex-col gap-px">
        {tools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </div>
  );
}
