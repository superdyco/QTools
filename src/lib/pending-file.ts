/**
 * A one-shot hand-off slot for a file chosen on the homepage.
 *
 * The product's core promise is "paste once, we route you to the right tool",
 * so dropping the file at the navigation boundary would break the flow. A File
 * cannot be serialised into a URL or localStorage, so it rides in module
 * memory instead: set before navigating, read once on arrival.
 *
 * Read and clear are separate on purpose. React re-runs state initialisers in
 * StrictMode, so the read has to be side-effect free — a combined `take()`
 * would hand the file to the first invocation and null to the second, losing
 * it in development only.
 *
 * Deliberately not a store with subscribers: nothing needs to react to it, and
 * a full page reload legitimately discards it.
 */
let pending: File | null = null;

export function setPendingFile(file: File): void {
  pending = file;
}

/** Side-effect free; safe to call during render. */
export function peekPendingFile(): File | null {
  return pending;
}

export function clearPendingFile(): void {
  pending = null;
}
