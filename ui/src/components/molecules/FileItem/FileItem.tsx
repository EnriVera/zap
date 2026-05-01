import { FileIcon } from "../../atoms/FileIcon/FileIcon";
import { IconClose } from "../../atoms/icons/IconClose";
import { fmtSize } from "../../../lib/format";
import type { StagedFile } from "../../../types/file";

interface FileItemProps {
  file: StagedFile;
  onRemove: () => void;
}

export function FileItem({ file, onRemove }: FileItemProps) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 bg-surface rounded-xl animate-slide-up shadow-[0_1px_4px_rgba(28,25,23,0.06)]">
      <div className="w-9 h-9 rounded-lg bg-fill flex items-center justify-center shrink-0">
        <FileIcon name={file.name} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink truncate">{file.name}</p>
        <p className="text-xs text-ink-soft">{fmtSize(file.size)}</p>
      </div>
      <button
        onClick={onRemove}
        className="text-ink-faint hover:text-danger transition-colors duration-150 p-1 rounded-md cursor-pointer"
      >
        <IconClose />
      </button>
    </div>
  );
}
