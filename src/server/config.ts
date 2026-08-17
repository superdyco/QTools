import path from "node:path";

/**
 * Server configuration.
 *
 * Defaults are chosen so a fresh clone runs with no setup: links land in a
 * local SQLite file and uploads on local disk. Production needs real object
 * storage — the prototype's copy names Cloudflare R2 — which is a deployment
 * decision, not a code one; see the store interfaces.
 */

/** Where the SQLite database and uploaded blobs live. */
export const DATA_DIR = process.env.QTOOLS_DATA_DIR
  ? path.resolve(process.env.QTOOLS_DATA_DIR)
  : path.resolve(process.cwd(), ".data");

export const LINKS_DB_PATH = path.join(DATA_DIR, "links.db");
export const BLOB_DIR = path.join(DATA_DIR, "blobs");

/** Rejected above this size. 10 MB matches nothing in the prototype — it had
 *  no real limit — so it is a starting point, not a product decision. */
export const MAX_UPLOAD_BYTES = Number(
  process.env.QTOOLS_MAX_UPLOAD_BYTES ?? 10 * 1024 * 1024,
);

/**
 * Origin used to build short links. The prototype used the placeholder domain
 * tb.to; a real domain is still undecided, so we fall back to the request's
 * own origin and serve redirects from /s.
 */
export function shortLinkBase(requestUrl: string): string {
  const configured = process.env.QTOOLS_SHORT_LINK_BASE;
  if (configured) return configured.replace(/\/$/, "");
  return `${new URL(requestUrl).origin}/s`;
}

export function publicOrigin(requestUrl: string): string {
  return process.env.QTOOLS_PUBLIC_ORIGIN ?? new URL(requestUrl).origin;
}
