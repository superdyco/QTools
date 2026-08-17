/**
 * Domain types for the QTools tool registry.
 *
 * Derived from the prototype's `TOOLS` / `CATS` constants in
 * QTools-standalone.html. The prototype kept two overlapping lists (one for
 * wired-up tools, one for the homepage grid); this file models the union so a
 * single registry can drive both.
 */

export type CategoryId = "url" | "image" | "developer" | "text";

/**
 * Where a tool's work happens.
 *
 * The prototype surfaces this to the user as a badge: `local` renders as
 * "🔒 本地處理" in the success palette, `server` renders as a plain "Server"
 * tag. It is a product promise, not an implementation detail.
 */
export type ProcessingMode = "local" | "server";

/** `available` tools have a page; `planned` ones only appear in the grid. */
export type ToolStatus = "available" | "planned";

export interface Category {
  id: CategoryId;
  /** Display name, e.g. "URL & Web". Rendered uppercase with wide tracking. */
  name: string;
  /**
   * Short label used when building a tool's badge row.
   * e.g. the QR tool sits in "URL & Web" and is tagged "URL".
   */
  tagLabel: string;
  order: number;
}

export interface ToolDefinition {
  /** URL segment: /tools/<slug> */
  slug: string;
  /** English product name, e.g. "Short URL". */
  name: string;
  /** One-line description in Traditional Chinese. */
  description: string;
  /** Single glyph rendered in JetBrains Mono, e.g. "↗" "▦" "{}". */
  icon: string;
  categoryId: CategoryId;
  processing: ProcessingMode;
  status: ToolStatus;
}

export interface ToolTag {
  label: string;
  variant: "default" | "local";
}

/** A category plus its tools, in display order. */
export interface CategorySection {
  category: Category;
  tools: ToolDefinition[];
}
