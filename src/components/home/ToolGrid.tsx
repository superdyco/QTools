import { ToolCategoryColumn } from "./ToolCategoryColumn";
import { getCategorySections } from "@/config/tools";

/**
 * The full tool directory, one column per category.
 *
 * `auto-fit` + `minmax(min(100%,252px),1fr)` collapses 4 → 3 → 2 → 1 columns
 * on its own; the prototype ships no breakpoints and neither do we.
 */
export function ToolGrid() {
  const sections = getCategorySections();

  return (
    <section className="mt-[76px]">
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,252px),1fr))] gap-[28px]">
        {sections.map((section) => (
          <ToolCategoryColumn key={section.category.id} {...section} />
        ))}
      </div>
    </section>
  );
}
