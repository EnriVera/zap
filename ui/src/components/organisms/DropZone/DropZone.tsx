import { useState, useRef, useCallback } from "react";
import { IconUpload } from "../../atoms/icons/IconUpload";
import { FileList } from "../FileList/FileList";
import type { StagedFile } from "../../../types/file";
import type { Translations } from "../../../i18n/translations";

interface DropZoneProps {
  files: StagedFile[];
  onFiles: (files: File[]) => void;
  onRemove: (index: number) => void;
  t: Translations;
}

export function DropZone({ files, onFiles, onRemove, t }: DropZoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const hasFiles = files.length > 0;

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const dropped = Array.from(e.dataTransfer.files);
      if (dropped.length) onFiles(dropped);
    },
    [onFiles],
  );

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragging(false);
  }, []);

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const picked = Array.from(e.target.files ?? []);
    if (picked.length) onFiles(picked);
    e.target.value = "";
  };

  return (
    <div
      onDrop={handleDrop}
      onDragOver={handleDrag}
      onDragEnter={handleDrag}
      onDragLeave={handleDragLeave}
      onClick={() => !hasFiles && inputRef.current?.click()}
      className={`flex-1 rounded-2xl flex flex-col items-center justify-center transition-all duration-200 ease-out p-8 relative overflow-hidden ${
        hasFiles ? "cursor-default" : "cursor-pointer"
      } ${
        dragging
          ? "border-2 border-dashed border-accent bg-accent-bg"
          : hasFiles
            ? "border-2 border-dashed border-line-stronger bg-bg-soft"
            : "border-2 border-dashed border-line-stronger bg-bg/50"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        multiple
        onChange={handleInput}
        className="hidden"
      />

      {!hasFiles ? (
        <div className="text-center animate-fade-in">
          <div className="w-14 h-14 rounded-2xl bg-fill-soft flex items-center justify-center mx-auto mb-5 text-ink-muted transition-all duration-200">
            <IconUpload />
          </div>
          <p className="text-base text-ink-muted leading-relaxed">
            {t.dropHint}{" "}
            <span
              onClick={(e) => {
                e.stopPropagation();
                inputRef.current?.click();
              }}
              className="text-accent-strong font-semibold cursor-pointer"
            >
              {t.browse}
            </span>
          </p>
          <p className="text-sm text-ink-soft mt-2">{t.fileSizeLimit}</p>
        </div>
      ) : (
        <div className="w-full animate-fade-in">
          <FileList
            files={files}
            onRemove={onRemove}
            onAdd={() => inputRef.current?.click()}
            t={t}
          />
        </div>
      )}

      {dragging && (
        <div className="absolute inset-0 rounded-[18px] bg-accent-bg-active flex items-center justify-center pointer-events-none">
          <p className="font-display font-bold text-lg text-accent-deep">
            {t.dropHere}
          </p>
        </div>
      )}
    </div>
  );
}
