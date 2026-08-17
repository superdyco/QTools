import { redirect } from "next/navigation";
import { notFound } from "next/navigation";
import { resolveLink } from "@/server/links/service";
import { sqliteLinkStore } from "@/server/links/sqlite-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Short-link redirect.
 *
 * Served from /s/<slug> because the production domain is still undecided —
 * the prototype used the placeholder tb.to at the apex. Set
 * QTOOLS_SHORT_LINK_BASE to point generated links at a real host.
 *
 * 307 rather than 301: a short link's target is editable in principle, and a
 * permanent redirect would be cached in browsers beyond our reach.
 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const record = await resolveLink(sqliteLinkStore, slug);
  if (!record) notFound();
  redirect(record.targetUrl);
}
