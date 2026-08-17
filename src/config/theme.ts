/**
 * Theme configuration.
 *
 * The prototype ships two different accent values: the stylesheet's `:root`
 * declares `#2F6BFF` (also the colour of the app icon), while the Claude
 * Design props panel defaults its `accent` knob to `#FF6B35`. We treat the
 * stylesheet value as the product's colour and the panel options as swatches.
 *
 * TODO(product): confirm the brand accent before launch.
 */
export const ACCENT = "#2F6BFF";

/** The four swatches offered by the prototype's design-time props panel. */
export const ACCENT_OPTIONS = [
  "#2F6BFF",
  "#12A594",
  "#FF6B35",
  "#7C5CFF",
] as const;

export const THEME_STORAGE_KEY = "qtools.theme";

/** How long a toast stays on screen, in ms. Matches the prototype. */
export const TOAST_DURATION_MS = 1800;
