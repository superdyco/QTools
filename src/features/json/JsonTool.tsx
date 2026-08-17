"use client";

import { useState } from "react";
import { useToast } from "@/components/feedback/ToastProvider";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/cn";

const SAMPLE = '{"name":"qtools","tools":["short-url","upload","qr"],"fast":true}';

const PLACEHOLDER = "格式化後的 JSON 會顯示在這裡";

const ACTION =
  "cursor-pointer rounded-[10px] px-[14px] py-[10px] text-[13.5px] whitespace-nowrap transition-colors";

/**
 * JSON Formatter — the one tool the prototype actually implemented, and the
 * only place it defined a real error state. That red output panel is reused as
 * the error treatment across the rest of the app.
 */
export function JsonTool() {
  const [input, setInput] = useState(SAMPLE);
  const [output, setOutput] = useState("");
  const [failed, setFailed] = useState(false);
  const { toast } = useToast();

  function run(indent: number) {
    try {
      setOutput(JSON.stringify(JSON.parse(input), null, indent));
      setFailed(false);
    } catch (error) {
      setOutput(`解析失敗：${(error as Error).message}`);
      setFailed(true);
    }
  }

  async function copy() {
    if (!output || failed) {
      toast("沒有可複製的內容");
      return;
    }
    toast((await copyText(output)) ? "已複製結果" : "複製失敗");
  }

  const meta = !output
    ? "尚未處理"
    : failed
      ? "無效的 JSON"
      : `${output.length} 字元 · ${output.split("\n").length} 行`;

  return (
    <div>
      <div className="flex flex-wrap gap-4">
        <div className="min-w-0 flex-[1_1_340px]">
          <div className="mb-2 text-[12.5px] font-semibold text-ink-2">
            Input
          </div>
          <textarea
            value={input}
            onChange={(event) => setInput(event.target.value)}
            rows={14}
            aria-label="JSON 輸入"
            placeholder={'{"name":"qtools","fast":true}'}
            className="w-full resize-y rounded-[14px] border border-line bg-surface p-4 font-mono text-[13px] leading-[1.65] shadow-card outline-none focus:border-accent"
          />
        </div>
        <div className="min-w-0 flex-[1_1_340px]">
          <div className="mb-2 text-[12.5px] font-semibold text-ink-2">
            Output
          </div>
          <div
            aria-live="polite"
            className={cn(
              "min-h-[298px] overflow-auto rounded-[14px] border p-4 font-mono text-[13px] leading-[1.65] break-all whitespace-pre-wrap shadow-card",
              failed
                ? "border-err bg-err-soft text-err"
                : output
                  ? "border-line bg-surface text-ink"
                  : "border-line bg-surface text-ink-3",
            )}
          >
            {output || PLACEHOLDER}
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => run(2)}
          className={cn(
            ACTION,
            "border border-transparent bg-accent px-[18px] font-semibold text-accent-ink hover:opacity-90",
          )}
        >
          Format
        </button>
        <button
          type="button"
          onClick={() => run(0)}
          className={cn(
            ACTION,
            "border border-line bg-surface-2 hover:border-line-2",
          )}
        >
          Minify
        </button>
        <button
          type="button"
          onClick={copy}
          className={cn(
            ACTION,
            "border border-line bg-surface-2 hover:border-line-2",
          )}
        >
          複製
        </button>
        <button
          type="button"
          onClick={() => {
            setInput("");
            setOutput("");
            setFailed(false);
          }}
          className={cn(ACTION, "border border-line text-ink-2 hover:text-ink")}
        >
          清除
        </button>
        <div className="flex-1" />
        <span className="font-mono text-[12px] text-ink-3">{meta}</span>
      </div>
    </div>
  );
}
