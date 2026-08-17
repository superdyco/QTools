import { fsBlobStore } from "@/server/blobs/fs-store";

export const runtime = "nodejs";

/** Serves an uploaded image. A real deployment would serve these from a CDN. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ name: string }> },
) {
  const { name } = await params;
  const blob = await fsBlobStore.get(name);
  if (!blob) return new Response("Not found", { status: 404 });

  return new Response(blob.data as BodyInit, {
    headers: {
      "Content-Type": blob.contentType,
      // Blob names are random and never reused, so they can be cached hard.
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
