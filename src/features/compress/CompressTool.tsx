"use client";

import { useEffect, useState } from "react";
import { useToast } from "@/components/feedback/ToastProvider";
import { DropZone } from "@/components/ui/DropZone";
import { NextStepsBar } from "@/components/ui/NextStepsBar";
import { Pill } from "@/components/ui/Pill";
import { downloadBlob } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/format";
import {
  COMPRESS_FORMATS,
  MAX_EDGE_OPTIONS,
  canEncode,
  compressImage,
  outputFilename,
  readImage,
  type CompressFormat,
  type CompressResult,
  type ImageInfo,
  type MaxEdgeOption,
} from "@/lib/image";
import { clearPendingFile, peekPendingFile } from "@/lib/pending-file";

const NEXT_STEPS = [
  { label: "上傳取得 URL", toolSlug: "upload" },
  { label: "轉成其他格式", toolSlug: "image-convert" },
  { label: "調整尺寸", toolSlug: "image-resize" },
  { label: "轉 Base64", toolSlug: "image-base64" },
];

/** Diagonal hatch behind a thumbnail, so transparency is visible. */
const CHECKER =
  "repeating-linear-gradient(45deg,var(--surface2),var(--surface2) 6px,var(--line) 6px,var(--line) 12px)";

const THUMB = "mb-3 h-[132px] w-full rounded-[11px] object-contain";

type Phase = "empty" | "ready" | "running" | "done";

/**
 * Image Compress — runs entirely in the browser.
 *
 * The prototype promised "全程在瀏覽器處理，不會上傳" and then faked the work
 * with a size formula. This does it for real via canvas re-encoding, which
 * also means metadata is always dropped (see the EXIF note below).
 */
export function CompressTool() {
  const [image, setImage] = useState<ImageInfo | null>(null);
  const [result, setResult] = useState<CompressResult | null>(null);
  const [phase, setPhase] = useState<Phase>("empty");
  const [error, setError] = useState("");

  const [quality, setQuality] = useState(75);
  const [format, setFormat] = useState<CompressFormat>("WebP");
  const [maxEdge, setMaxEdge] = useState<MaxEdgeOption>("原始尺寸");
  const [unsupported, setUnsupported] = useState<CompressFormat[]>([]);

  const { toast } = useToast();
  // Read during render so StrictMode's repeated initialiser call is harmless.
  const [handedOver] = useState(peekPendingFile);

  async function accept(file: File) {
    setError("");
    try {
      const info = await readImage(file);
      setImage((previous) => {
        if (previous) URL.revokeObjectURL(previous.previewUrl);
        return info;
      });
      setResult((previous) => {
        if (previous) URL.revokeObjectURL(previous.previewUrl);
        return null;
      });
      setPhase("ready");
    } catch {
      setError("無法讀取這個檔案，可能不是支援的圖片格式");
      setPhase("empty");
    }
  }

  // Which formats this browser can actually encode. AVIF is the one that
  // commonly fails; see canEncode() for why silence would be worse.
  useEffect(() => {
    let active = true;
    void Promise.all(
      COMPRESS_FORMATS.map(async (candidate) =>
        (await canEncode(candidate)) ? null : candidate,
      ),
    ).then((results) => {
      if (active) setUnsupported(results.filter((entry) => entry !== null));
    });
    return () => {
      active = false;
    };
  }, []);

  // Pick up a file chosen on the homepage, if the user arrived that way.
  useEffect(() => {
    if (!handedOver) return;
    clearPendingFile();
    let active = true;
    void readImage(handedOver).then(
      (info) => {
        if (!active) return;
        setImage(info);
        setPhase("ready");
      },
      () => {
        if (!active) return;
        setError("無法讀取這個檔案，可能不是支援的圖片格式");
      },
    );
    return () => {
      active = false;
    };
  }, [handedOver]);

  /** Any settings change invalidates a finished result, as in the prototype. */
  function invalidate() {
    setPhase((current) => (current === "done" ? "ready" : current));
  }

  async function run() {
    if (!image || phase === "running") return;
    setPhase("running");
    setError("");
    try {
      const next = await compressImage(image.file, { quality, format, maxEdge });
      setResult((previous) => {
        if (previous) URL.revokeObjectURL(previous.previewUrl);
        return next;
      });
      setPhase("done");
    } catch (caught) {
      setError((caught as Error).message);
      setPhase("ready");
    }
  }

  function reset() {
    if (image) URL.revokeObjectURL(image.previewUrl);
    if (result) URL.revokeObjectURL(result.previewUrl);
    setImage(null);
    setResult(null);
    setPhase("empty");
    setError("");
  }

  const errorBox = error ? (
    <p
      role="alert"
      className="mt-3 rounded-[10px] border border-err bg-err-soft px-3 py-2 text-[13px] text-err"
    >
      {error}
    </p>
  ) : null;

  if (phase === "empty" || !image) {
    return (
      <div>
        <DropZone
          icon="⤓"
          title="把圖片拖進來"
          hint="或點擊選擇檔案 · 全程在瀏覽器處理，不會上傳"
          onFiles={(files) => void accept(files[0])}
          onReject={() => toast("請放入圖片檔案")}
        />
        {errorBox}
      </div>
    );
  }

  const finished = phase === "done" && result !== null;
  const savedPercent = result
    ? Math.max(0, Math.round(100 - (result.blob.size / image.file.size) * 100))
    : 0;

  return (
    <div className="flex flex-wrap items-start gap-5">
      {/* Settings */}
      <div className="min-w-0 flex-[1_1_300px] rounded-[16px] border border-line bg-surface p-5 shadow-card">
        <div className="mb-[14px] text-[12.5px] font-semibold text-ink-2">
          設定
        </div>

        <div className="mb-[18px]">
          <div className="mb-2 flex items-baseline justify-between">
            <label htmlFor="cp-quality" className="text-[13.5px]">
              品質
            </label>
            <span className="font-mono text-[12.5px] text-accent">
              {quality}
            </span>
          </div>
          <input
            id="cp-quality"
            type="range"
            min={40}
            max={100}
            step={5}
            value={quality}
            onChange={(event) => {
              setQuality(Number(event.target.value));
              invalidate();
            }}
            className="w-full accent-[var(--accent)]"
          />
        </div>

        <div className="mb-[18px]">
          <span className="mb-2 block text-[13.5px]">輸出格式</span>
          <div className="flex flex-wrap gap-[6px]">
            {COMPRESS_FORMATS.map((option) => {
              const blocked = unsupported.includes(option);
              return (
                <Pill
                  key={option}
                  label={option}
                  selected={option === format}
                  disabled={blocked}
                  title={blocked ? `此瀏覽器不支援輸出 ${option}` : undefined}
                  onClick={() => {
                    setFormat(option);
                    invalidate();
                  }}
                />
              );
            })}
          </div>
        </div>

        <div className="mb-[18px]">
          <span className="mb-2 block text-[13.5px]">最長邊</span>
          <div className="flex flex-wrap gap-[6px]">
            {MAX_EDGE_OPTIONS.map((option) => (
              <Pill
                key={option}
                label={option}
                selected={option === maxEdge}
                onClick={() => {
                  setMaxEdge(option);
                  invalidate();
                }}
              />
            ))}
          </div>
        </div>

        {/* Canvas re-encoding drops all metadata, so stripping EXIF is not a
            choice we can offer the user — it is always on. */}
        <div className="mb-[18px] flex items-start gap-2">
          <span
            aria-hidden
            className="flex h-5 w-5 flex-none items-center justify-center rounded-[6px] bg-accent text-[12px] leading-none text-accent-ink opacity-70"
          >
            ✓
          </span>
          <span className="text-[13.5px]">
            同時清除 EXIF 中繼資料
            <span className="mt-[2px] block text-[12px] text-ink-3">
              瀏覽器重新編碼一律移除中繼資料
            </span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => void run()}
          disabled={phase === "running"}
          className={cn(
            "w-full cursor-pointer rounded-[12px] border border-transparent bg-accent px-4 py-[13px] text-[14.5px] font-semibold text-accent-ink transition-opacity hover:opacity-90",
            phase === "running" && "cursor-default opacity-60 hover:opacity-60",
          )}
        >
          {phase === "running"
            ? "壓縮中…"
            : finished
              ? "以新設定重新壓縮"
              : "開始壓縮"}
        </button>

        {errorBox}
      </div>

      {/* Before / after */}
      <div className="min-w-0 flex-[1_1_380px]">
        <div className="overflow-hidden rounded-[16px] border border-line bg-surface shadow-card">
          <div className="flex flex-wrap">
            <div className="min-w-[150px] flex-[1_1_50%] border-r border-line p-[18px]">
              <div className="mb-[10px] text-[11.5px] tracking-[0.05em] text-ink-3 uppercase">
                原始
              </div>
              {/* Object URLs of user files; next/image cannot optimise these. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.previewUrl}
                alt=""
                className={THUMB}
                style={{ background: CHECKER }}
              />
              <div className="font-mono text-[17px] font-medium">
                {formatBytes(image.file.size)}
              </div>
              <div className="mt-[3px] font-mono text-[12px] text-ink-3">
                {image.width} × {image.height}
              </div>
            </div>
            <div className="min-w-[150px] flex-[1_1_50%] p-[18px]">
              <div className="mb-[10px] text-[11.5px] tracking-[0.05em] text-ink-3 uppercase">
                壓縮後
              </div>
              {finished ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={result.previewUrl}
                  alt=""
                  className={THUMB}
                  style={{ background: CHECKER }}
                />
              ) : (
                <div className="mb-3 flex h-[132px] items-center justify-center rounded-[11px] border border-dashed border-line-2 bg-surface-2 font-mono text-[12px] text-ink-3">
                  {phase === "running" ? "…" : "預覽"}
                </div>
              )}
              <div
                className={cn(
                  "font-mono text-[17px] font-medium",
                  finished ? "text-ok" : "text-ink-3",
                )}
              >
                {finished ? formatBytes(result.blob.size) : "—"}
              </div>
              <div className="mt-[3px] font-mono text-[12px] text-ink-3">
                {finished
                  ? `${result.width} × ${result.height} · ${result.format}`
                  : phase === "running"
                    ? "處理中…"
                    : "尚未壓縮"}
              </div>
            </div>
          </div>
          {finished ? (
            <div className="flex flex-wrap items-center gap-[10px] border-t border-line bg-ok-soft px-[18px] py-[13px] text-ok">
              <span className="text-[13.5px] font-semibold">
                省下 {savedPercent}%
              </span>
              <span className="text-[13px] opacity-85">
                {formatBytes(image.file.size)} → {formatBytes(result.blob.size)}{" "}
                · EXIF 已清除
              </span>
            </div>
          ) : null}
        </div>

        {finished ? (
          <div className="animate-[rise_0.2s_ease-out]">
            <div className="mt-[14px] flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  downloadBlob(
                    result.blob,
                    outputFilename(image.file.name, result.format),
                  );
                  toast(
                    `已下載 ${formatBytes(result.blob.size)} ${result.format}`,
                  );
                }}
                className="cursor-pointer rounded-[10px] border border-transparent bg-accent px-4 py-[10px] text-[13.5px] font-semibold whitespace-nowrap text-accent-ink transition-opacity hover:opacity-90"
              >
                下載
              </button>
              <button
                type="button"
                onClick={reset}
                className="cursor-pointer rounded-[10px] border border-line px-[14px] py-[10px] text-[13.5px] whitespace-nowrap text-ink-2 transition-colors hover:text-ink"
              >
                換一張
              </button>
            </div>
            <NextStepsBar steps={NEXT_STEPS} />
          </div>
        ) : null}
      </div>
    </div>
  );
}
