import { randomUUID } from "node:crypto";
import { fail, ok } from "@/server/api-result";
import { MAX_UPLOAD_BYTES, publicOrigin } from "@/server/config";
import { fsBlobStore } from "@/server/blobs/fs-store";
import { clientKey, rateLimit } from "@/server/rate-limit";

export const runtime = "nodejs";

/**
 * Formats we are willing to store. The client transcodes to WebP before
 * uploading, so WebP is the normal case; the others are here so a direct API
 * call is not silently mangled.
 */
const ALLOWED = new Map([
  ["image/webp", "webp"],
  ["image/png", "png"],
  ["image/jpeg", "jpg"],
  ["image/gif", "gif"],
]);

export interface UploadResponse {
  directUrl: string;
  contentType: string;
  sizeBytes: number;
}

export async function POST(request: Request) {
  if (!rateLimit(clientKey(request, "uploads"), 60)) {
    return fail("rate_limited", "太多次了，請稍後再試");
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail("no_file", "沒有收到檔案");
  }

  const file = form.get("file");
  if (!(file instanceof File)) return fail("no_file", "沒有收到檔案");

  const extension = ALLOWED.get(file.type);
  if (!extension) return fail("unsupported_type", "不支援這個檔案格式");

  if (file.size > MAX_UPLOAD_BYTES) {
    const limitMb = Math.round(MAX_UPLOAD_BYTES / 1024 / 1024);
    return fail("too_large", `檔案超過 ${limitMb} MB 上限`);
  }

  const name = `${randomUUID()}.${extension}`;
  const data = new Uint8Array(await file.arrayBuffer());

  try {
    const stored = await fsBlobStore.put(name, data, file.type);
    return ok<UploadResponse>(
      {
        directUrl: `${publicOrigin(request.url)}/i/${stored.name}`,
        contentType: stored.contentType,
        sizeBytes: stored.sizeBytes,
      },
      201,
    );
  } catch {
    return fail("server_error", "儲存失敗，請再試一次");
  }
}
