"use client";

import { useTheme } from "./useTheme";

/**
 * The header's theme switch. Matches the prototype: a 34px square button
 * showing ◐ in light mode and ◑ in dark mode.
 */
export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      title="切換主題"
      aria-label={isDark ? "切換至淺色主題" : "切換至深色主題"}
      className="flex h-[34px] w-[34px] flex-none cursor-pointer items-center justify-center rounded-[10px] border border-line bg-surface text-[13px] transition-colors hover:border-line-2"
    >
      <span aria-hidden>{isDark ? "◑" : "◐"}</span>
    </button>
  );
}
