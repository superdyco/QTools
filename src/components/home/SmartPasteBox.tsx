"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { useToast } from "@/components/feedback/ToastProvider";
import { detectImage, detectText } from "@/lib/detect";
import { cn } from "@/lib/cn";
import { DetectionPanel } from "./DetectionPanel";

function firstImage(files: FileList | null | undefined): File | null {
  if (!files) return null;
  return Array.from(files).find((file) => file.type.startsWith("image/")) ?? null;
}

/**
 * The universal input on the homepage — the product's front door.
 *
 * Text and image are mutually exclusive, matching the prototype: dropping an
 * image clears the textarea, and typing clears the image.
 */
export function SmartPasteBox() {
  const [text, setText] = useState("");
  // The File, not just its metadata: it rides along to the chosen tool.
  const [image, setImage] = useState<File | null>(null);
  const [draggingOver, setDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const detection = image ? detectImage(image) : detectText(text);

  function acceptImage(file: File) {
    setImage(file);
    setText("");
  }

  function onTextChange(event: ChangeEvent<HTMLTextAreaElement>) {
    setText(event.target.value);
    setImage(null);
  }

  function onFileInputChange(event: ChangeEvent<HTMLInputElement>) {
    const file = firstImage(event.target.files);
    if (file) acceptImage(file);
    // Reset so picking the same file twice still fires a change event.
    event.target.value = "";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDraggingOver(false);
    const file = firstImage(event.dataTransfer.files);
    if (file) acceptImage(file);
    else if (event.dataTransfer.files.length) toast("請放入圖片檔案");
  }

  return (
    <section className="mx-auto max-w-[760px]">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDraggingOver(true);
        }}
        onDragLeave={() => setDraggingOver(false)}
        onDrop={onDrop}
        className={cn(
          "overflow-hidden rounded-[18px] border bg-surface shadow-card transition-colors",
          // The prototype never had real drag-and-drop, so it specifies no
          // drag state; this borrows the drop-zone treatment it does define.
          draggingOver ? "border-accent bg-accent-soft" : "border-line",
        )}
      >
        <textarea
          value={text}
          onChange={onTextChange}
          onPaste={(event) => {
            const file = firstImage(event.clipboardData.files);
            if (!file) return;
            event.preventDefault();
            acceptImage(file);
          }}
          rows={4}
          aria-label="貼上要處理的內容"
          placeholder="貼上網址、文字、JSON、JWT，或把圖片拖進來…"
          className="block w-full resize-none border-none bg-transparent px-[22px] pt-[22px] pb-2 font-mono text-[16.5px] leading-[1.6] outline-none"
        />
        <div className="flex flex-wrap items-center gap-[10px] pt-[10px] pr-4 pb-[14px] pl-[22px]">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex flex-none cursor-pointer items-center gap-[7px] rounded-[10px] border border-line bg-surface-2 px-3 py-[7px] text-[13px] whitespace-nowrap text-ink-2 transition-colors hover:border-line-2 hover:text-ink"
          >
            <span aria-hidden className="font-mono text-[12px]">
              ⇧
            </span>
            拖入或上傳圖片
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={onFileInputChange}
            className="hidden"
          />
          <div className="flex-1" />
          <span className="text-[12px] text-ink-3">
            {text.length ? `${text.length} 字元` : ""}
          </span>
        </div>
      </div>

      {detection ? (
        <DetectionPanel detection={detection} file={image} />
      ) : null}
    </section>
  );
}
