import { THEME_STORAGE_KEY } from "@/config/theme";

/**
 * Runs before first paint to stamp `data-theme` on <html>, so a visitor who
 * picked dark never sees a light flash. Kept in sync with `applyTheme` in
 * components/theme/useTheme.
 *
 * A stored value of "system" writes nothing — the CSS already follows
 * prefers-color-scheme when the attribute is absent.
 */
export const themeInitScript = `(function(){try{var s=localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(s==="light"||s==="dark"){document.documentElement.setAttribute("data-theme",s)}}catch(e){}})();`;
