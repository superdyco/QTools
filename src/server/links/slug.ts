import { randomInt } from "node:crypto";

/**
 * Slug alphabet with the visually ambiguous characters removed (0/O, 1/l/I).
 * Short links get read aloud and retyped, so the cost of a collision-free but
 * unreadable alphabet is higher than the extra entropy is worth.
 */
const ALPHABET = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const SLUG_LENGTH = 5;

/** Paths the app itself owns, which therefore cannot be aliases. */
const RESERVED = new Set([
  "api",
  "tools",
  "s",
  "i",
  "_next",
  "favicon.ico",
  "robots.txt",
  "sitemap.xml",
]);

const ALIAS_PATTERN = /^[a-zA-Z0-9_-]{3,32}$/;

export function generateSlug(length = SLUG_LENGTH): string {
  let slug = "";
  for (let index = 0; index < length; index += 1) {
    slug += ALPHABET[randomInt(ALPHABET.length)];
  }
  return slug;
}

export type AliasProblem = "format" | "reserved" | null;

export function checkAlias(alias: string): AliasProblem {
  if (!ALIAS_PATTERN.test(alias)) return "format";
  if (RESERVED.has(alias.toLowerCase())) return "reserved";
  return null;
}

export type LinkExpiry = "never" | "7d" | "30d";

const EXPIRY_DAYS: Record<LinkExpiry, number | null> = {
  never: null,
  "7d": 7,
  "30d": 30,
};

export function isLinkExpiry(value: unknown): value is LinkExpiry {
  return value === "never" || value === "7d" || value === "30d";
}

/** Absolute expiry instant, or null for links that never lapse. */
export function expiryToDate(expiry: LinkExpiry, now = new Date()): Date | null {
  const days = EXPIRY_DAYS[expiry];
  if (days === null) return null;
  return new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
}

/**
 * Only http(s) may be shortened. Anything else — javascript:, data: — would
 * turn the shortener into a delivery mechanism for the payload.
 */
export function normaliseTargetUrl(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
  if (!parsed.hostname) return null;
  return parsed.toString();
}
