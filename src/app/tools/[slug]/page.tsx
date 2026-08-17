import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { ToolPageLayout } from "@/components/layout/ToolPageLayout";
import { EmptyState } from "@/components/ui/EmptyState";
import { getAvailableTools, getToolBySlug } from "@/config/tools";
import { CompressTool } from "@/features/compress/CompressTool";
import { JsonTool } from "@/features/json/JsonTool";
import { QrTool } from "@/features/qr/QrTool";
import { ShortUrlTool } from "@/features/shorturl/ShortUrlTool";
import { UploadTool } from "@/features/upload/UploadTool";

interface ToolPageProps {
  params: Promise<{ slug: string }>;
}

/**
 * Slug to implementation.
 *
 * A slug missing from this map still gets a page — it renders the
 * "coming soon" body — so the registry and the built tools can advance
 * independently.
 */
const TOOL_BODIES: Record<string, () => ReactNode> = {
  json: JsonTool,
  qr: QrTool,
  compress: CompressTool,
  shorturl: ShortUrlTool,
  upload: UploadTool,
};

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

  const Body = TOOL_BODIES[tool.slug];

  return (
    <ToolPageLayout tool={tool}>
      {Body ? (
        <Body />
      ) : (
        <EmptyState
          icon={tool.icon}
          title="功能實作中"
          hint="這個工具需要後端支援，將在後續階段加入。"
        />
      )}
    </ToolPageLayout>
  );
}
