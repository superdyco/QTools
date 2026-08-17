"use client";

import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { cn } from "@/lib/cn";

/**
 * Real file intake: click, drag-and-drop, or a multi-select picker.
 *
 * The prototype's drop zones were buttons that flipped a boolean — it had no
 * file input and no drop handler anywhere.
 */
export function DropZone({
  icon,
  title,
  hint,
  accept = "image/*",
  multiple = false,
  onFiles,
  onReject,
}: {
  icon: string;
  title: string;
  hint: string;
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  /** Called when the user dropped something, but nothing usable. */
  onReject?: () => void;
}) {
  const [draggingOver, setDraggingOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  function take(list: FileList | null) {
    const files = Array.from(list ?? []).filter((file) =>
      file.type.startsWith("image/"),
    );
    if (files.length) onFiles(multiple ? files : files.slice(0, 1));
    else if (list?.length) onReject?.();
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDraggingOver(false);
    take(event.dataTransfer.files);
  }

  function onInputChange(event: ChangeEvent<HTMLInputElement>) {
    take(event.target.files);
    // Reset so re-picking the same file still fires a change event.
    event.target.value = "";
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setDraggingOver(true);
      }}
      onDragLeave={() => setDraggingOver(false)}
      onDrop={onDrop}
    >
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className={cn(
          "flex w-full cursor-pointer flex-col items-center gap-2 rounded-[18px] border-[1.5px] border-dashed px-6 py-[66px] text-center transition-colors",
          draggingOver
            ? "border-accent bg-accent-soft"
            : "border-line-2 bg-surface hover:border-accent hover:bg-accent-soft",
        )}
      >
        <span aria-hidden className="font-mono text-[20px] text-ink-3">
          {icon}
        </span>
        <span className="text-[16px] font-semibold text-ink">{title}</span>
        <span className="text-[13.5px] text-ink-2">{hint}</span>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        onChange={onInputChange}
        className="hidden"
      />
    </div>
  );
}
