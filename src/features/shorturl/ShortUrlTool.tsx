"use client";

import { useMemo, useState } from "react";
import { useToast } from "@/components/feedback/ToastProvider";
import { NextStepsBar } from "@/components/ui/NextStepsBar";
import { copyText, downloadBlob } from "@/lib/clipboard";
import { cn } from "@/lib/cn";
import { postJson } from "@/lib/api";
import { createQrMatrix, qrToPngBlob, type QrMatrix } from "@/lib/qr";
import type { ApiError } from "@/server/api-result";
import type { CreateLinkResponse } from "@/app/api/links/route";

const EXPIRY_OPTIONS = [
  { value: "never", label: "永久" },
  { value: "7d", label: "7 天" },
  { value: "30d", label: "30 天" },
] as const;

const NEXT_STEPS = [
  { label: "自訂 QR", toolSlug: "qr" },
  { label: "檢查跳轉", toolSlug: "redirect-checker" },
  { label: "預覽分享卡片", toolSlug: "og-preview" },
];

const QR_PX = 116;

const FIELD =
  "w-full rounded-[10px] border border-line bg-surface-2 px-[11px] py-[9px] font-mono text-[13.5px] outline-none focus:border-accent";

function MiniQr({ matrix }: { matrix: QrMatrix }) {
  const cell = QR_PX / matrix.size;
  const rects = [];
  for (let row = 0; row < matrix.size; row += 1) {
    for (let col = 0; col < matrix.size; col += 1) {
      if (!matrix.cells[row * matrix.size + col]) continue;
      rects.push(
        <rect
          key={`${row}-${col}`}
          x={col * cell}
          y={row * cell}
          width={cell}
          height={cell}
          fill="currentColor"
        />,
      );
    }
  }
  return (
    <div className="rounded-[12px] border border-line bg-white p-3 leading-[0] text-[#211E1A]">
      <svg
        width={QR_PX}
        height={QR_PX}
        viewBox={`0 0 ${QR_PX} ${QR_PX}`}
        role="img"
        aria-label="短網址的 QR Code"
      >
        {rects}
      </svg>
    </div>
  );
}

/**
 * Short URL.
 *
 * The prototype faked this with a 900ms timer returning a hardcoded slug, and
 * its advanced fields were not even bound to state. Both now reach the API,
 * which owns slug generation, alias collisions and expiry.
 */
export function ShortUrlTool() {
  const [url, setUrl] = useState("");
  const [alias, setAlias] = useState("");
  const [expiry, setExpiry] =
    useState<(typeof EXPIRY_OPTIONS)[number]["value"]>("never");
  const [advanced, setAdvanced] = useState(false);

  const [busy, setBusy] = useState(false);
  const [link, setLink] = useState<CreateLinkResponse | null>(null);
  const [error, setError] = useState<ApiError | null>(null);

  const { toast } = useToast();

  const matrix = useMemo(
    () => (link ? createQrMatrix(link.shortUrl) : null),
    [link],
  );

  async function submit() {
    if (busy) return;
    setBusy(true);
    setError(null);

    const result = await postJson<CreateLinkResponse>("/api/links", {
      url,
      alias: alias.trim() || undefined,
      expiry,
    });

    if (result.ok) {
      setLink(result.data);
      // A failed alias should not silently persist into the next link.
      setAlias("");
    } else {
      setError(result.error);
      setLink(null);
    }
    setBusy(false);
  }

  function reset() {
    setUrl("");
    setAlias("");
    setLink(null);
    setError(null);
  }

  const fieldError = (field: string) =>
    error?.field === field ? error.message : null;

  return (
    <div className="flex flex-wrap items-start gap-5">
      {/* Form */}
      <div className="min-w-0 flex-[1_1_340px] rounded-[16px] border border-line bg-surface p-5 shadow-card">
        <label
          htmlFor="su-url"
          className="mb-[6px] block text-[12.5px] font-semibold text-ink-2"
        >
          長網址
        </label>
        <input
          id="su-url"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") void submit();
          }}
          placeholder="https://example.com/very-long-url"
          className={cn(
            "w-full rounded-[12px] border bg-surface-2 px-[13px] py-[11px] text-[14px] outline-none focus:bg-surface",
            fieldError("url") ? "border-err" : "border-line focus:border-accent",
          )}
        />

        <button
          type="button"
          onClick={() => setAdvanced((open) => !open)}
          className="mt-3 cursor-pointer text-[13px] text-ink-2 transition-colors hover:text-ink"
        >
          {advanced ? "▾ " : "▸ "}進階設定
        </button>

        {advanced ? (
          <div className="mt-3 flex flex-wrap gap-3">
            <div className="flex-[1_1_150px]">
              <label
                htmlFor="su-alias"
                className="mb-[6px] block text-[12px] text-ink-3"
              >
                自訂別名
              </label>
              <input
                id="su-alias"
                value={alias}
                onChange={(event) => setAlias(event.target.value)}
                placeholder="my-link"
                className={cn(FIELD, fieldError("alias") && "border-err")}
              />
            </div>
            <div className="flex-[1_1_150px]">
              <label
                htmlFor="su-expiry"
                className="mb-[6px] block text-[12px] text-ink-3"
              >
                有效期限
              </label>
              <select
                id="su-expiry"
                value={expiry}
                onChange={(event) =>
                  setExpiry(
                    event.target.value as (typeof EXPIRY_OPTIONS)[number]["value"],
                  )
                }
                className="w-full rounded-[10px] border border-line bg-surface-2 px-[11px] py-[9px] text-[13.5px] outline-none focus:border-accent"
              >
                {EXPIRY_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => void submit()}
          disabled={busy}
          className={cn(
            "mt-4 w-full cursor-pointer rounded-[12px] border border-transparent bg-accent px-4 py-[13px] text-[14.5px] font-semibold text-accent-ink transition-opacity hover:opacity-90",
            busy && "cursor-default opacity-60 hover:opacity-60",
          )}
        >
          {busy ? "處理中…" : "縮短網址"}
        </button>

        {error ? (
          <p
            role="alert"
            className="mt-3 rounded-[10px] border border-err bg-err-soft px-3 py-2 text-[13px] text-err"
          >
            {error.message}
          </p>
        ) : null}
      </div>

      {/* Result */}
      <div className="min-w-0 flex-[1_1_340px]">
        {!link || !matrix ? (
          <div className="rounded-[16px] border border-dashed border-line-2 px-5 py-[44px] text-center text-[13.5px] text-ink-3">
            結果會顯示在這裡
          </div>
        ) : (
          <div className="animate-[rise_0.2s_ease-out]">
            <div className="flex flex-wrap items-center gap-5 rounded-[16px] border border-line bg-surface p-5 shadow-card">
              <div className="min-w-0 flex-[1_1_180px]">
                <div className="mb-[10px] flex items-center gap-[7px] text-[12.5px] text-ok">
                  <span
                    aria-hidden
                    className="block h-[6px] w-[6px] rounded-full bg-ok"
                  />
                  已建立
                </div>
                <div className="mb-[14px] font-mono text-[19px] font-medium tracking-[-0.02em] break-all">
                  {link.shortUrl}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      toast(
                        (await copyText(link.shortUrl))
                          ? `已複製 ${link.shortUrl}`
                          : "複製失敗",
                      );
                    }}
                    className="cursor-pointer rounded-[10px] border border-transparent bg-accent px-4 py-[9px] text-[13.5px] font-semibold whitespace-nowrap text-accent-ink transition-opacity hover:opacity-90"
                  >
                    複製
                  </button>
                  <a
                    href={link.shortUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="cursor-pointer rounded-[10px] border border-line bg-surface-2 px-[14px] py-[9px] text-[13.5px] whitespace-nowrap text-ink transition-colors hover:border-line-2 hover:text-ink"
                  >
                    開啟
                  </a>
                  <button
                    type="button"
                    onClick={reset}
                    className="cursor-pointer rounded-[10px] border border-line px-[14px] py-[9px] text-[13.5px] whitespace-nowrap text-ink-2 transition-colors hover:text-ink"
                  >
                    再縮一個
                  </button>
                </div>
              </div>
              <div className="flex flex-col items-center gap-2">
                <MiniQr matrix={matrix} />
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      downloadBlob(
                        await qrToPngBlob(matrix),
                        `${link.slug}.png`,
                      );
                      toast("QR 已下載");
                    } catch {
                      toast("下載失敗");
                    }
                  }}
                  className="cursor-pointer text-[11.5px] text-ink-3 transition-colors hover:text-ink"
                >
                  下載 QR
                </button>
              </div>
            </div>
            <NextStepsBar steps={NEXT_STEPS} />
          </div>
        )}
      </div>
    </div>
  );
}
