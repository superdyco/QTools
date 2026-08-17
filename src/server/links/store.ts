export interface LinkRecord {
  slug: string;
  targetUrl: string;
  /** ISO 8601, or null when the link never expires. */
  expiresAt: string | null;
  createdAt: string;
}

/**
 * Persistence port for short links.
 *
 * Kept to four methods so swapping the local SQLite driver for Cloudflare
 * KV/D1 — which the prototype's storage copy implies — stays a contained
 * change rather than a rewrite of the route handlers.
 */
export interface LinkStore {
  insert(record: LinkRecord): Promise<void>;
  findBySlug(slug: string): Promise<LinkRecord | null>;
  exists(slug: string): Promise<boolean>;
  deleteExpired(now: Date): Promise<number>;
}
