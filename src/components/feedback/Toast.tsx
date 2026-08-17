"use client";

/**
 * The visual half of the toast system. One message at a time, pinned to the
 * bottom centre, exactly as the prototype rendered it.
 */
export function Toast({ message }: { message: string }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed bottom-[28px] left-1/2 z-60 -translate-x-1/2 animate-[rise_0.16s_ease-out] rounded-[12px] bg-ink px-[18px] py-[11px] text-[13.5px] font-medium text-bg shadow-[0_8px_30px_rgba(0,0,0,.25)]"
    >
      {message}
    </div>
  );
}
