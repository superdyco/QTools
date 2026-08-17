"use client";

import { useSyncExternalStore } from "react";
import { THEME_STORAGE_KEY } from "@/config/theme";

export type ThemeMode = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const DARK_QUERY = "(prefers-color-scheme: dark)";

/* -------------------------------------------------------------------------
   Theme is external state (localStorage + the <html> attribute), so it lives
   in a module store read through useSyncExternalStore rather than in React
   state synced by an effect.
------------------------------------------------------------------------- */

const listeners = new Set<() => void>();
let cached: ThemeMode | null = null;

function readStored(): ThemeMode {
  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (raw === "light" || raw === "dark" || raw === "system") return raw;
  } catch {
    // Storage can be unavailable (private mode, blocked cookies).
  }
  return "system";
}

function subscribeTheme(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

function getThemeSnapshot(): ThemeMode {
  cached ??= readStored();
  return cached;
}

/** Before hydration we cannot know the choice; the init script handles paint. */
function getServerThemeSnapshot(): ThemeMode {
  return "system";
}

function subscribeSystem(onChange: () => void) {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function getSystemSnapshot(): ResolvedTheme {
  return window.matchMedia(DARK_QUERY).matches ? "dark" : "light";
}

function getServerSystemSnapshot(): ResolvedTheme {
  return "light";
}

export function setThemeMode(next: ThemeMode) {
  cached = next;
  const root = document.documentElement;
  if (next === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", next);
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // Non-fatal: the choice just will not survive a reload.
  }
  listeners.forEach((listener) => listener());
}

export interface UseThemeResult {
  /** What the user chose. `system` follows the OS. */
  theme: ThemeMode;
  /** What is actually on screen right now. */
  resolvedTheme: ResolvedTheme;
  setTheme: (next: ThemeMode) => void;
  /** Flips between light and dark, pinning an explicit choice. */
  toggleTheme: () => void;
}

export function useTheme(): UseThemeResult {
  const theme = useSyncExternalStore(
    subscribeTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
  const systemTheme = useSyncExternalStore(
    subscribeSystem,
    getSystemSnapshot,
    getServerSystemSnapshot,
  );

  const resolvedTheme = theme === "system" ? systemTheme : theme;

  return {
    theme,
    resolvedTheme,
    setTheme: setThemeMode,
    toggleTheme: () =>
      setThemeMode(resolvedTheme === "light" ? "dark" : "light"),
  };
}
