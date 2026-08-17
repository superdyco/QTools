/**
 * Browser-local image compression.
 *
 * Everything here runs on the user's machine — the prototype states this as a
 * product promise ("全程在瀏覽器處理，不會上傳"), so no bytes may leave the
 * page. Canvas re-encoding keeps that promise with zero dependencies.
 */

export const COMPRESS_FORMATS = ["WebP", "AVIF", "JPEG", "PNG"] as const;
export type CompressFormat = (typeof COMPRESS_FORMATS)[number];

export const MAX_EDGE_OPTIONS = ["原始尺寸", "2048px", "1200px", "800px"] as const;
export type MaxEdgeOption = (typeof MAX_EDGE_OPTIONS)[number];

const MIME: Record<CompressFormat, string> = {
  WebP: "image/webp",
  AVIF: "image/avif",
  JPEG: "image/jpeg",
  PNG: "image/png",
};

const EXTENSION: Record<CompressFormat, string> = {
  WebP: "webp",
  AVIF: "avif",
  JPEG: "jpg",
  PNG: "png",
};

const MAX_EDGE_PX: Record<MaxEdgeOption, number | null> = {
  原始尺寸: null,
  "2048px": 2048,
  "1200px": 1200,
  "800px": 800,
};

export interface CompressSettings {
  /** 40–100. Ignored by PNG, which is lossless. */
  quality: number;
  format: CompressFormat;
  maxEdge: MaxEdgeOption;
}

export interface ImageInfo {
  file: File;
  width: number;
  height: number;
  previewUrl: string;
}

export interface CompressResult {
  blob: Blob;
  width: number;
  height: number;
  previewUrl: string;
  format: CompressFormat;
}

/**
 * Whether this browser can *encode* the format.
 *
 * canvas.toBlob silently falls back to PNG for types it cannot encode, so
 * without this check the UI would report an AVIF that is really a PNG. No
 * major browser ships an AVIF encoder in canvas today, which is why the
 * prototype's AVIF option cannot be honoured yet.
 */
export async function canEncode(format: CompressFormat): Promise<boolean> {
  const mime = MIME[format];
  const canvas = document.createElement("canvas");
  canvas.width = 1;
  canvas.height = 1;
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, mime),
  );
  return blob?.type === mime;
}

/** Reads a File into pixel dimensions plus an object URL for preview. */
export async function readImage(file: File): Promise<ImageInfo> {
  const bitmap = await createImageBitmap(file, {
    // Honour EXIF orientation so portrait photos are not re-encoded sideways.
    imageOrientation: "from-image",
  });
  const info: ImageInfo = {
    file,
    width: bitmap.width,
    height: bitmap.height,
    previewUrl: URL.createObjectURL(file),
  };
  bitmap.close();
  return info;
}

function targetSize(
  width: number,
  height: number,
  maxEdge: MaxEdgeOption,
): { width: number; height: number } {
  const limit = MAX_EDGE_PX[maxEdge];
  const longest = Math.max(width, height);
  if (!limit || longest <= limit) return { width, height };
  const ratio = limit / longest;
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

export async function compressImage(
  file: File,
  settings: CompressSettings,
): Promise<CompressResult> {
  const bitmap = await createImageBitmap(file, {
    imageOrientation: "from-image",
  });
  const { width, height } = targetSize(
    bitmap.width,
    bitmap.height,
    settings.maxEdge,
  );

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bitmap.close();
    throw new Error("無法建立畫布");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  const mime = MIME[settings.format];
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, mime, settings.quality / 100),
  );
  if (!blob) throw new Error("壓縮失敗，請換一個格式再試");
  if (blob.type !== mime) {
    throw new Error(`此瀏覽器不支援輸出 ${settings.format}`);
  }

  return {
    blob,
    width,
    height,
    previewUrl: URL.createObjectURL(blob),
    format: settings.format,
  };
}

/** "photo.jpg" + WebP -> "photo.webp" */
export function outputFilename(
  original: string,
  format: CompressFormat,
): string {
  const base = original.replace(/\.[^.]+$/, "") || "image";
  return `${base}.${EXTENSION[format]}`;
}
