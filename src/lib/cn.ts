/**
 * Join class names, dropping falsy entries.
 *
 * Deliberately minimal — we do not have conflicting-utility merge problems
 * yet, so `clsx`/`tailwind-merge` would be premature.
 */
export function cn(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}
