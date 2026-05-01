import { useState, useRef } from "react";
import { IconPlus } from "../../atoms/icons/IconPlus";
import type { Translations } from "../../../i18n/translations";

interface InlineDropRowProps {
  t: Translations;
  onFiles: (files: File[]) => void;
  colSpan: number;
}

export function InlineDropRow({ t, onFiles, colSpan }: InlineDropRowProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = Array.from(e.dataTransfer.files);
    if (dropped.length) onFiles(dropped);
  };

  return (
    <tr>
      <td
        colSpan={colSpan}
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragEnter={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node))
            setDragging(false);
        }}
        onClick={() => inputRef.current?.click()}
        className={`px-6 py-[18px] cursor-pointer border-t border-dashed border-line-strong transition-colors duration-150 ${
          dragging ? "bg-accent-bg" : "bg-transparent"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          className="hidden"
          onChange={(e) => {
            onFiles(Array.from(e.target.files ?? []));
            e.target.value = "";
          }}
        />
        <div className="flex items-center gap-2.5">
          <div
            className={`w-7 h-7 rounded-lg border border-dashed flex items-center justify-center shrink-0 transition-all duration-150 ${
              dragging
                ? "border-accent-strong text-accent-strong"
                : "border-ink-faint text-ink-faint"
            }`}
          >
            <IconPlus />
          </div>
          <span
            className={`text-sm transition-colors duration-150 ${
              dragging ? "text-accent-deep" : "text-ink-soft"
            }`}
          >
            {dragging ? t.dropZoneInlineActive : t.dropZoneInline}
          </span>
        </div>
      </td>
    </tr>
  );
}
