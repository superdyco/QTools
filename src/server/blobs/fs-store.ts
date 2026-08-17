import fs from "node:fs/promises";
import path from "node:path";
import { BLOB_DIR } from "@/server/config";
import type { BlobStore } from "./store";

const CONTENT_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".gif": "image/gif",
  ".avif": "image/avif",
};

/** Refuses anything that could climb out of the blob directory. */
function resolveSafe(name: string): string | null {
  if (!/^[A-Za-z0-9._-]+$/.test(name)) return null;
  const target = path.join(BLOB_DIR, name);
  if (path.dirname(path.resolve(target)) !== path.resolve(BLOB_DIR)) return null;
  return target;
}

/** Local BlobStore. Replace with an R2/S3 driver for a real deployment. */
export const fsBlobStore: BlobStore = {
  async put(name, data, contentType) {
    const target = resolveSafe(name);
    if (!target) throw new Error("Invalid blob name");
    await fs.mkdir(BLOB_DIR, { recursive: true });
    await fs.writeFile(target, data);
    return { name, contentType, sizeBytes: data.byteLength };
  },

  async get(name) {
    const target = resolveSafe(name);
    if (!target) return null;
    try {
      // Blobs are runtime data under DATA_DIR, not build inputs. Without this
      // hint the bundler cannot prove the path is scoped and traces the entire
      // project into the server output.
      const data = await fs.readFile(/* turbopackIgnore: true */ target);
      return {
        data: new Uint8Array(data),
        contentType:
          CONTENT_TYPES[path.extname(name).toLowerCase()] ??
          "application/octet-stream",
      };
    } catch {
      return null;
    }
  },
};
