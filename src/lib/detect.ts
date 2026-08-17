/**
 * Content-type detection for the homepage paste box.
 *
 * This is the product's core interaction: the user pastes something without
 * knowing which tool they need, and we name the type and offer the tools that
 * apply. The three patterns and the branch order below are transcribed from
 * the prototype's `detect()` — order matters, since a JWT also satisfies
 * looser patterns.
 *
 * Deliberately dependency-free: no registry lookup, no React. Whether an
 * action's target tool is shipped yet is a rendering concern, resolved against
 * the registry at the call site.
 */

import { formatBytes } from "./format";

export type DetectionKind = "url" | "jwt" | "json" | "text" | "image";

export interface DetectionAction {
  label: string;
  /** Slug of a tool in the registry. May not be built yet. */
  toolSlug: string;
}

export interface Detection {
  kind: DetectionKind;
  /** Badge text, e.g. "URL". */
  label: string;
  /** Muted line after the badge. */
  hint: string;
  /** First entry is the primary suggestion. */
  actions: DetectionAction[];
}

/** Just the file facts we need, so tests need not construct a real File. */
export interface ImageMeta {
  name: string;
  size: number;
}

const URL_PATTERN = /^https?:\/\/\S+$/i;
const JWT_PATTERN = /^[\w-]+\.[\w-]+\.[\w.\-+/=]+$/;
const JSON_PATTERN = /^[{[]/;

function action(label: string, toolSlug: string): DetectionAction {
  return { label, toolSlug };
}

/**
 * Detects what a pasted string is. Returns null for empty input, which the UI
 * reads as "show nothing yet".
 */
export function detectText(input: string): Detection | null {
  const text = input.trim();
  if (!text) return null;

  if (URL_PATTERN.test(text)) {
    return {
      kind: "url",
      label: "URL",
      hint: "可縮短、產生 QR 或解析",
      actions: [
        action("縮短網址", "shorturl"),
        action("產生 QR Code", "qr"),
        action("URL Encode", "url-encode"),
        action("檢查跳轉", "redirect-checker"),
      ],
    };
  }

  // Before JSON: a JWT is three dot-separated base64url segments and would
  // otherwise fall through to the generic text branch.
  if (JWT_PATTERN.test(text)) {
    return {
      kind: "jwt",
      label: "JWT",
      hint: "在瀏覽器本地解碼",
      actions: [
        action("解碼 JWT", "jwt"),
        action("驗證過期時間", "jwt"),
        action("複製 Payload", "jwt"),
      ],
    };
  }

  // Intentionally shallow — a leading brace or bracket is enough to offer the
  // formatter, which reports parse errors far better than we could here.
  if (JSON_PATTERN.test(text)) {
    return {
      kind: "json",
      label: "JSON",
      hint: `${text.length} 個字元`,
      actions: [
        action("格式化", "json"),
        action("壓縮", "json"),
        action("驗證", "json"),
      ],
    };
  }

  return {
    kind: "text",
    label: "Text",
    hint: `${text.length} 個字元`,
    actions: [
      action("Base64 編碼", "base64"),
      action("產生 Hash", "hash"),
      action("簡繁轉換", "cn-tw"),
      action("全形半形轉換", "fullwidth"),
    ],
  };
}

/** An image takes precedence over any text in the box, as in the prototype. */
export function detectImage(file: ImageMeta): Detection {
  return {
    kind: "image",
    label: "Image",
    hint: `${file.name} · ${formatBytes(file.size)}`,
    actions: [
      action("壓縮", "compress"),
      action("上傳取得 URL", "upload"),
      action("轉 WebP", "image-convert"),
      action("調整尺寸", "image-resize"),
      action("清除 EXIF", "exif"),
      action("轉 Base64", "image-base64"),
    ],
  };
}
