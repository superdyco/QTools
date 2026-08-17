import type { LinkRecord, LinkStore } from "./store";
import {
  checkAlias,
  expiryToDate,
  generateSlug,
  normaliseTargetUrl,
  type LinkExpiry,
} from "./slug";

export interface CreateLinkInput {
  url: string;
  alias?: string;
  expiry: LinkExpiry;
}

export type CreateLinkFailure =
  | { reason: "invalid_url" }
  | { reason: "invalid_alias"; problem: "format" | "reserved" }
  | { reason: "alias_taken" }
  | { reason: "exhausted" };

export type CreateLinkOutcome =
  | { ok: true; record: LinkRecord }
  | ({ ok: false } & CreateLinkFailure);

/** How many random slugs to try before giving up on a collision. */
const MAX_ATTEMPTS = 8;

export async function createLink(
  store: LinkStore,
  input: CreateLinkInput,
  now = new Date(),
): Promise<CreateLinkOutcome> {
  const targetUrl = normaliseTargetUrl(input.url);
  if (!targetUrl) return { ok: false, reason: "invalid_url" };

  const expiresAt = expiryToDate(input.expiry, now)?.toISOString() ?? null;
  const base = {
    targetUrl,
    expiresAt,
    createdAt: now.toISOString(),
  };

  if (input.alias) {
    const problem = checkAlias(input.alias);
    if (problem) return { ok: false, reason: "invalid_alias", problem };
    if (await store.exists(input.alias)) {
      return { ok: false, reason: "alias_taken" };
    }
    const record = { slug: input.alias, ...base };
    await store.insert(record);
    return { ok: true, record };
  }

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    const slug = generateSlug();
    if (await store.exists(slug)) continue;
    const record = { slug, ...base };
    await store.insert(record);
    return { ok: true, record };
  }

  return { ok: false, reason: "exhausted" };
}

/** Returns the link only if it exists and has not lapsed. */
export async function resolveLink(
  store: LinkStore,
  slug: string,
  now = new Date(),
): Promise<LinkRecord | null> {
  const record = await store.findBySlug(slug);
  if (!record) return null;
  if (record.expiresAt && new Date(record.expiresAt) <= now) return null;
  return record;
}
