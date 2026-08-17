import type {
  Category,
  CategoryId,
  CategorySection,
  ToolDefinition,
  ToolTag,
} from "@/types/tool";

/**
 * The single source of truth for every tool QTools ships or plans to ship.
 *
 * Navigation, the homepage grid, tool page metadata and static route
 * generation all read from here — nothing about a tool is hardcoded in a
 * component.
 *
 * Order matters: categories render left-to-right and tools render top-to-bottom
 * exactly as listed, matching the prototype's `CATS` array.
 */

export const CATEGORIES: Category[] = [
  { id: "url", name: "URL & Web", tagLabel: "URL", order: 0 },
  { id: "image", name: "Image", tagLabel: "Image", order: 1 },
  { id: "developer", name: "Developer", tagLabel: "Developer", order: 2 },
  { id: "text", name: "Text", tagLabel: "Text", order: 3 },
];

export const TOOLS: ToolDefinition[] = [
  // ── URL & Web ──────────────────────────────────────────────────────────
  {
    slug: "shorturl",
    name: "Short URL",
    description: "縮短並分享連結",
    icon: "↗",
    categoryId: "url",
    processing: "server",
    status: "available",
  },
  {
    slug: "qr",
    name: "QR Code",
    description: "把內容變成 QR Code",
    icon: "▦",
    categoryId: "url",
    processing: "local",
    status: "available",
  },
  {
    slug: "url-encode",
    name: "URL Encode",
    description: "編碼與解碼網址",
    icon: "%",
    categoryId: "url",
    processing: "local",
    status: "planned",
  },
  {
    slug: "redirect-checker",
    name: "Redirect Checker",
    description: "追蹤跳轉路徑",
    icon: "⇢",
    categoryId: "url",
    // Following redirects cross-origin needs a server hop; see notes in the
    // architecture spec — this is an inference, not a prototype decision.
    processing: "server",
    status: "planned",
  },
  {
    slug: "og-preview",
    name: "Open Graph Preview",
    description: "預覽分享卡片",
    icon: "▭",
    categoryId: "url",
    processing: "server",
    status: "planned",
  },

  // ── Image ──────────────────────────────────────────────────────────────
  {
    slug: "upload",
    name: "Image Upload",
    description: "上傳圖片取得公開 URL",
    icon: "⇧",
    categoryId: "image",
    processing: "server",
    status: "available",
  },
  {
    slug: "compress",
    name: "Image Compress",
    description: "縮小檔案大小",
    icon: "⤓",
    categoryId: "image",
    processing: "local",
    status: "available",
  },
  {
    slug: "image-convert",
    name: "Image Convert",
    description: "轉成 WebP / AVIF",
    icon: "⇄",
    categoryId: "image",
    processing: "local",
    status: "planned",
  },
  {
    slug: "image-resize",
    name: "Image Resize",
    description: "調整尺寸",
    icon: "⤢",
    categoryId: "image",
    processing: "local",
    status: "planned",
  },
  {
    slug: "image-base64",
    name: "Image → Base64",
    description: "轉成 Data URI",
    icon: "B64",
    categoryId: "image",
    processing: "local",
    status: "planned",
  },
  {
    slug: "exif",
    name: "EXIF Viewer",
    description: "檢視或清除中繼資料",
    icon: "ⓘ",
    categoryId: "image",
    processing: "local",
    status: "planned",
  },
  {
    slug: "favicon",
    name: "Favicon Generator",
    description: "產生全尺寸 favicon",
    icon: "✦",
    categoryId: "image",
    processing: "local",
    status: "planned",
  },

  // ── Developer ──────────────────────────────────────────────────────────
  {
    slug: "json",
    name: "JSON Formatter",
    description: "格式化、驗證與壓縮",
    icon: "{}",
    categoryId: "developer",
    processing: "local",
    status: "available",
  },
  {
    slug: "jwt",
    name: "JWT Decoder",
    description: "解出 Header 與 Payload",
    icon: "JWT",
    categoryId: "developer",
    processing: "local",
    status: "planned",
  },
  {
    slug: "base64",
    name: "Base64",
    description: "編碼與解碼",
    icon: "B64",
    categoryId: "developer",
    processing: "local",
    status: "planned",
  },
  {
    slug: "uuid",
    name: "UUID Generator",
    description: "產生 v4 UUID",
    icon: "ID",
    categoryId: "developer",
    processing: "local",
    status: "planned",
  },
  {
    slug: "hash",
    name: "Hash Generator",
    description: "MD5 / SHA 系列",
    icon: "#",
    categoryId: "developer",
    processing: "local",
    status: "planned",
  },
  {
    slug: "regex",
    name: "Regex Tester",
    description: "即時比對與擷取",
    icon: ".*",
    categoryId: "developer",
    processing: "local",
    status: "planned",
  },

  // ── Text ───────────────────────────────────────────────────────────────
  {
    slug: "cn-tw",
    name: "簡繁轉換",
    description: "簡體與繁體互換",
    icon: "繁",
    categoryId: "text",
    processing: "local",
    status: "planned",
  },
  {
    slug: "fullwidth",
    name: "全形半形轉換",
    description: "統一標點寬度",
    icon: "全",
    categoryId: "text",
    processing: "local",
    status: "planned",
  },
  {
    slug: "text-diff",
    name: "Text Diff",
    description: "比對兩段文字差異",
    icon: "±",
    categoryId: "text",
    processing: "local",
    status: "planned",
  },
  {
    slug: "markdown",
    name: "Markdown Preview",
    description: "即時預覽 Markdown",
    icon: "M↓",
    categoryId: "text",
    processing: "local",
    status: "planned",
  },
];

const TOOLS_BY_SLUG = new Map(TOOLS.map((tool) => [tool.slug, tool]));
const CATEGORIES_BY_ID = new Map(CATEGORIES.map((cat) => [cat.id, cat]));

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOLS_BY_SLUG.get(slug);
}

export function getCategory(id: CategoryId): Category {
  const category = CATEGORIES_BY_ID.get(id);
  if (!category) throw new Error(`Unknown category: ${id}`);
  return category;
}

/** Tools that have a real page today. Drives `generateStaticParams`. */
export function getAvailableTools(): ToolDefinition[] {
  return TOOLS.filter((tool) => tool.status === "available");
}

/** Categories with their tools, ready for the homepage grid. */
export function getCategorySections(): CategorySection[] {
  return [...CATEGORIES]
    .sort((a, b) => a.order - b.order)
    .map((category) => ({
      category,
      tools: TOOLS.filter((tool) => tool.categoryId === category.id),
    }));
}

/**
 * Badge row for a tool page header.
 *
 * The prototype stored these literally (`shorturl: tags: ["URL", "Server"]`)
 * but every entry follows the same rule — category label first, processing
 * mode second — so we derive them instead of duplicating data.
 */
export function getToolTags(tool: ToolDefinition): ToolTag[] {
  const category = getCategory(tool.categoryId);
  return [
    { label: category.tagLabel, variant: "default" },
    tool.processing === "local"
      ? { label: "🔒 本地處理", variant: "local" }
      : { label: "Server", variant: "default" },
  ];
}
