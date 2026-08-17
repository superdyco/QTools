/**
 * Human-readable byte size.
 *
 * Matches how the prototype wrote file sizes in its mock upload list —
 * "420 KB", "1.8 MB", "38 MB" — i.e. whole kilobytes, one decimal megabyte.
 */
export function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return "—";
  if (bytes < 1024) return `${Math.round(bytes)} B`;

  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;

  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(1)} MB`;

  return `${(mb / 1024).toFixed(1)} GB`;
}
