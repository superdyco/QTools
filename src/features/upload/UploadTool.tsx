"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "@/components/feedback/ToastProvider";
import { DropZone } from "@/components/ui/DropZone";
import { NextStepsBar } from "@/components/ui/NextStepsBar";
import { postForm } from "@/lib/api";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { buildEmbedFormats } from "@/lib/embed-formats";
import { formatBytes } from "@/lib/format";
import { compressImage, outputFilename } from "@/lib/image";
import { clearPendingFile, peekPendingFile } from "@/lib/pending-file";
import type { UploadResponse } from "@/app/api/uploads/route";

const NEXT_STEPS = [
  { label: "壓縮這批圖片", toolSlug: "compress" },
  { label: "產生 QR Code", toolSlug: "qr" },
  { label: "縮短這個 URL", toolSlug: "shorturl" },
];

type Status = "queued" | "uploading" | "ok" | "fail";

interface Item {
  id: string;
  file: File;
  name: string;
  status: Status;
  url?: string;
  storedBytes?: number;
  error?: string;
}

const STATUS_LABEL: Record<Status, string> = {
  queued: "等待中",
  uploading: "上傳中",
  ok: "完成",
  fail: "失敗",
};

const STATUS_STYLE: Record<Status, string> = {
  queued: "bg-surface-2 text-ink-3",
  uploading: "bg-surface-2 text-ink-3",
  ok: "bg-ok-soft text-ok",
  fail: "bg-err-soft text-err",
};

/**
 * Image Upload.
 *
 * Transcoding to WebP happens in the browser before the bytes leave, reusing
 * the compress tool's canvas path. That keeps the server thin and matches the
 * prototype, whose mock URLs were all .webp regardless of what went in. It
 * also explains the prototype's two failing fixtures — .heic and .tiff are
 * exactly the formats a browser canvas cannot decode.
 */
export function UploadTool() {
  const [items, setItems] = useState<Item[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const { toast } = useToast();

  // A file handed over from the homepage, if the user arrived that way.
  const [handedOver] = useState(peekPendingFile);
  const started = useRef(false);

  const update = useCallback((id: string, patch: Partial<Item>) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }, []);

  const upload = useCallback(
    async (item: Item) => {
      update(item.id, { status: "uploading", error: undefined });

      let payload: Blob;
      try {
        // Quality 82 is a deliberate default for hosting: visually clean at
        // roughly a third of the bytes. Not exposed here — the compress tool
        // is where you go to tune it.
        const encoded = await compressImage(item.file, {
          quality: 82,
          format: "WebP",
          maxEdge: "原始尺寸",
        });
        payload = encoded.blob;
      } catch {
        update(item.id, { status: "fail", error: "格式不支援，無法讀取這張圖" });
        return;
      }

      const form = new FormData();
      form.append(
        "file",
        new File([payload], outputFilename(item.name, "WebP"), {
          type: "image/webp",
        }),
      );

      const result = await postForm<UploadResponse>("/api/uploads", form);
      if (result.ok) {
        update(item.id, {
          status: "ok",
          url: result.data.directUrl,
          storedBytes: result.data.sizeBytes,
        });
      } else {
        update(item.id, { status: "fail", error: result.error.message });
      }
    },
    [update],
  );

  /** Sequential on purpose: predictable ordering, and no thundering herd. */
  const runQueue = useCallback(
    async (queued: Item[]) => {
      for (const item of queued) {
        await upload(item);
      }
    },
    [upload],
  );

  const accept = useCallback(
    (files: File[]) => {
      const added: Item[] = files.map((file) => ({
        id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
        file,
        name: file.name,
        status: "queued",
      }));
      setItems((current) => [...current, ...added]);
      setSelectedId((current) => current ?? added[0]?.id ?? null);
      void runQueue(added);
    },
    [runQueue],
  );

  useEffect(() => {
    if (!handedOver || started.current) return;
    started.current = true;
    clearPendingFile();
    accept([handedOver]);
  }, [handedOver, accept]);

  if (!items.length) {
    return (
      <div>
        <DropZone
          icon="⇧"
          title="把圖片拖進來"
          hint="或點擊選擇檔案 · 支援貼上 · 可多選"
          multiple
          onFiles={accept}
          onReject={() => toast("請放入圖片檔案")}
        />
        <div className="mt-[14px] flex flex-wrap items-center gap-[10px]">
          <span className="text-[12.5px] text-ink-2">輸出格式</span>
          <span className="flex-none rounded-[8px] border border-line bg-surface-2 px-[10px] py-1 text-[12.5px] whitespace-nowrap">
            WebP — 自動轉換
          </span>
        </div>
      </div>
    );
  }

  const okItems = items.filter((item) => item.status === "ok");
  const failed = items.filter((item) => item.status === "fail");
  const busy = items.filter(
    (item) => item.status === "queued" || item.status === "uploading",
  );
  const selected = items.find((item) => item.id === selectedId) ?? items[0];

  const bannerTitle = busy.length
    ? "上傳中…"
    : failed.length
      ? `${okItems.length} 張已上傳 · ${failed.length} 張失敗`
      : `${okItems.length} 張全部完成`;

  const bannerSub = busy.length
    ? `${items.length - busy.length} / ${items.length}`
    : failed.length
      ? "失敗的檔案格式不支援或超過大小限制"
      : "所有連結已可使用";

  return (
    <div className="flex flex-wrap items-start gap-5">
      {/* Queue */}
      <div className="min-w-0 flex-[1_1_340px]">
        <div
          className={cn(
            "flex flex-wrap items-center gap-[10px] rounded-[12px] border border-transparent px-[15px] py-3",
            busy.length
              ? "bg-surface-2 text-ink-2"
              : failed.length
                ? "bg-err-soft text-err"
                : "bg-ok-soft text-ok",
          )}
        >
          <span className="text-[13.5px] font-semibold">{bannerTitle}</span>
          <span className="text-[13px] opacity-85">{bannerSub}</span>
        </div>

        <div className="mt-3 overflow-hidden rounded-[16px] border border-line bg-surface shadow-card">
          {items.map((item, index) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={cn(
                "flex w-full cursor-pointer items-center gap-3 px-[14px] py-[11px] text-left transition-colors",
                index > 0 && "border-t border-line",
                item.id === selected.id ? "bg-surface-2" : "hover:bg-surface-2",
              )}
            >
              <span className="flex min-w-0 flex-1 flex-col gap-px">
                <span className="truncate text-[13.5px]">{item.name}</span>
                <span className="truncate font-mono text-[11.5px] text-ink-3">
                  {item.status === "ok" && item.storedBytes !== undefined
                    ? `${formatBytes(item.file.size)} → ${formatBytes(item.storedBytes)} · WebP`
                    : item.status === "fail"
                      ? (item.error ?? "上傳失敗")
                      : formatBytes(item.file.size)}
                </span>
              </span>
              <span
                className={cn(
                  "flex-none rounded-[7px] px-2 py-[3px] font-mono text-[11.5px]",
                  STATUS_STYLE[item.status],
                )}
              >
                {STATUS_LABEL[item.status]}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-3 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!okItems.length}
            onClick={async () => {
              const all = okItems.map((item) => item.url).join("\n");
              toast(
                (await copyText(all))
                  ? `已複製 ${okItems.length} 個 URL`
                  : "複製失敗",
              );
            }}
            className="cursor-pointer rounded-[10px] border border-line bg-surface px-[13px] py-2 text-[13px] whitespace-nowrap transition-colors hover:border-line-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            複製全部 URL
          </button>
          <button
            type="button"
            disabled={!failed.length || busy.length > 0}
            onClick={() => void runQueue(failed)}
            className="cursor-pointer rounded-[10px] border border-line bg-surface px-[13px] py-2 text-[13px] whitespace-nowrap transition-colors hover:border-line-2 disabled:cursor-not-allowed disabled:opacity-40"
          >
            重試失敗項目
          </button>
          <button
            type="button"
            onClick={() => {
              setItems([]);
              setSelectedId(null);
            }}
            className="cursor-pointer rounded-[10px] border border-line px-[13px] py-2 text-[13px] whitespace-nowrap text-ink-2 transition-colors hover:text-ink"
          >
            重新開始
          </button>
        </div>
      </div>

      {/* Detail */}
      <div className="min-w-0 flex-[1_1_340px] rounded-[16px] border border-line bg-surface p-5 shadow-card">
        <div className="truncate text-[14px] font-medium">{selected.name}</div>
        <div className="mt-1 font-mono text-[12px] text-ink-3">
          {selected.status === "ok" && selected.storedBytes !== undefined
            ? `${formatBytes(selected.storedBytes)} · 已上傳`
            : selected.status === "fail"
              ? (selected.error ?? "上傳失敗")
              : "上傳中…"}
        </div>

        {selected.status === "ok" && selected.url ? (
          <div className="mt-4 animate-[rise_0.2s_ease-out]">
            <div className="flex flex-col gap-[10px]">
              {buildEmbedFormats(selected.url).map((format) => (
                <div key={format.label}>
                  <div className="mb-[5px] flex items-center gap-2">
                    <span className="text-[11.5px] tracking-[0.05em] text-ink-3 uppercase">
                      {format.label}
                    </span>
                    <button
                      type="button"
                      onClick={async () => {
                        toast(
                          (await copyText(format.value))
                            ? `已複製 ${format.label}`
                            : "複製失敗",
                        );
                      }}
                      className="cursor-pointer text-[11.5px] text-ink-3 transition-colors hover:text-accent"
                    >
                      複製
                    </button>
                  </div>
                  <div className="rounded-[10px] border border-line bg-surface-2 px-[11px] py-2 font-mono text-[12px] break-all">
                    {format.value}
                  </div>
                </div>
              ))}
            </div>
            <NextStepsBar steps={NEXT_STEPS} />
          </div>
        ) : (
          <div className="mt-4 rounded-[12px] border border-dashed border-line-2 px-4 py-8 text-center text-[13px] text-ink-3">
            {selected.status === "fail"
              ? "這個檔案沒有上傳成功"
              : "上傳完成後這裡會出現連結"}
          </div>
        )}
      </div>
    </div>
  );
}
