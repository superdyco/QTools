"use client";

import { useState } from "react";
import { useToast } from "@/components/feedback/ToastProvider";

/**
 * The universal input on the homepage.
 *
 * PHASE 1 SCOPE — this is the visual shell only. Content-type detection and
 * the recommended-action row that follows it are Phase 2; the textarea keeps
 * its character count so the box behaves, but nothing is inspected yet.
 */
export function SmartPasteBox() {
  const [text, setText] = useState("");
  const { toast } = useToast();

  return (
    <section className="mx-auto max-w-[760px]">
      <div className="overflow-hidden rounded-[18px] border border-line bg-surface shadow-card">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={4}
          aria-label="貼上要處理的內容"
          placeholder="貼上網址、文字、JSON、JWT，或把圖片拖進來…"
          className="block w-full resize-none border-none bg-transparent px-[22px] pt-[22px] pb-2 font-mono text-[16.5px] leading-[1.6] outline-none"
        />
        <div className="flex flex-wrap items-center gap-[10px] pt-[10px] pr-4 pb-[14px] pl-[22px]">
          <button
            type="button"
            onClick={() => toast("此功能規劃中")}
            className="flex flex-none cursor-pointer items-center gap-[7px] rounded-[10px] border border-line bg-surface-2 px-3 py-[7px] text-[13px] whitespace-nowrap text-ink-2 transition-colors hover:border-line-2 hover:text-ink"
          >
            <span aria-hidden className="font-mono text-[12px]">
              ⇧
            </span>
            拖入或上傳圖片
          </button>
          <div className="flex-1" />
          <span className="text-[12px] text-ink-3">
            {text.length ? `${text.length} 字元` : ""}
          </span>
        </div>
      </div>
    </section>
  );
}
