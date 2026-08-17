import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ToolPageLayout } from "@/components/layout/ToolPageLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAvailableTools, getToolBySlug } from "@/config/tools";

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

/** Only shipped tools get a route; planned ones are grid entries, not pages. */
export function generateStaticParams() {
  return getAvailableTools().map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({
  params,
}: ToolPageProps): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || tool.status !== "available") return { title: "QTools" };
  return {
    title: `${tool.name} — QTools`,
    description: tool.description,
  };
}

export default async function ToolPage({ params }: ToolPageProps) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || tool.status !== "available") notFound();

  return (
    <ToolPageLayout tool={tool}>
      {/* PHASE 1 SCOPE — the shared chrome is real, the tool bodies land in
          Phase 3 (local tools) and Phase 4 (server tools). */}
      <EmptyState
        icon={tool.icon}
        title="功能實作中"
        hint="這個工具的介面已規劃完成，實作將在後續階段加入。"
      />
    </ToolPageLayout>
  );
}
