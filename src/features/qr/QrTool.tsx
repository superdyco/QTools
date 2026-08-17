"use client";

import { useMemo, useState } from "react";
import { useToast } from "@/components/feedback/ToastProvider";
import { downloadBlob } from "@/lib/clipboard";
import { createQrMatrix, qrToPngBlob, type QrMatrix } from "@/lib/qr";

const DEFAULT_TEXT = "https://example.com";
const RENDER_PX = 156;

/** Draws the matrix as one <rect> per dark module, matching the prototype. */
function QrSvg({ matrix }: { matrix: QrMatrix }) {
  const cell = RENDER_PX / matrix.size;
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
    // Locked to black-on-white in both themes — a QR code has to stay
    // high-contrast to scan.
    <div className="rounded-[12px] border border-line bg-white p-3 leading-[0] text-[#211E1A]">
      <svg
        width={RENDER_PX}
        height={RENDER_PX}
        viewBox={`0 0 ${RENDER_PX} ${RENDER_PX}`}
        role="img"
        aria-label="QR Code"
      >
        {rects}
      </svg>
    </div>
  );
}

export function QrTool() {
  const [text, setText] = useState(DEFAULT_TEXT);
  const { toast } = useToast();

  // Encoding throws when the payload exceeds the largest symbol's capacity.
  const { matrix, error } = useMemo(() => {
    const trimmed = text.trim();
    if (!trimmed) return { matrix: null, error: "" };
    try {
      return { matrix: createQrMatrix(trimmed), error: "" };
    } catch {
      return { matrix: null, error: "內容太長，無法產生 QR Code" };
    }
  }, [text]);

  async function download() {
    if (!matrix) return;
    try {
      downloadBlob(await qrToPngBlob(matrix), "qrcode.png");
      toast("已下載 qrcode.png");
    } catch {
      toast("下載失敗");
    }
  }

  return (
    <div className="flex flex-wrap items-start gap-5">
      <div className="min-w-0 flex-[1_1_320px] rounded-[16px] border border-line bg-surface p-5 shadow-card">
        <label
          htmlFor="qr-content"
          className="mb-[9px] block text-[12.5px] font-semibold text-ink-2"
        >
          內容
        </label>
        <textarea
          id="qr-content"
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={4}
          placeholder="網址或任意文字"
          className="w-full resize-y rounded-[12px] border border-line bg-surface-2 px-[14px] py-[13px] font-mono text-[14px] outline-none focus:border-accent focus:bg-surface"
        />
        {error ? (
          <p
            role="alert"
            className="mt-3 rounded-[10px] border border-err bg-err-soft px-3 py-2 text-[13px] text-err"
          >
            {error}
          </p>
        ) : null}
      </div>

      <div className="flex flex-[1_1_260px] flex-col items-center gap-[14px] rounded-[16px] border border-line bg-surface p-6 shadow-card">
        {matrix ? (
          <QrSvg matrix={matrix} />
        ) : (
          <div className="flex h-[180px] w-[180px] items-center justify-center rounded-[12px] border border-dashed border-line-2 text-[13px] text-ink-3">
            {error ? "無法產生" : "輸入內容以產生"}
          </div>
        )}
        <div className="flex flex-wrap justify-center gap-2">
          <button
            type="button"
            onClick={download}
            disabled={!matrix}
            className="cursor-pointer rounded-[10px] border border-transparent bg-accent px-[15px] py-[9px] text-[13.5px] font-semibold whitespace-nowrap text-accent-ink transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
          >
            下載 PNG
          </button>
          <button
            type="button"
            onClick={() => toast("此功能規劃中")}
            className="cursor-pointer rounded-[10px] border border-line bg-surface-2 px-[14px] py-[9px] text-[13.5px] whitespace-nowrap transition-colors hover:border-line-2"
          >
            自訂樣式
          </button>
        </div>
      </div>
    </div>
  );
}
