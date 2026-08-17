/**
 * Fixed-window rate limit, held in process memory.
 *
 * Short-URL and image-host endpoints attract abuse, so shipping without any
 * limit would be irresponsible. This one only protects a single instance —
 * behind multiple replicas it becomes per-replica, and a shared store is
 * needed. That is a deployment decision, so the interface stays small.
 */
const WINDOW_MS = 60_000;

const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, limit: number): boolean {
  const now = Date.now();
  const entry = hits.get(key);

  if (!entry || now >= entry.resetAt) {
    hits.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return true;
  }
  if (entry.count >= limit) return false;

  entry.count += 1;
  return true;
}

/** Best-effort client identity; behind a proxy this needs the real header. */
export function clientKey(request: Request, scope: string): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const ip = forwarded?.split(",")[0]?.trim() || "local";
  return `${scope}:${ip}`;
}
