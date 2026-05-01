import { FileItem } from "../../molecules/FileItem/FileItem";
import type { StagedFile } from "../../../types/file";
import type { Translations } from "../../../i18n/translations";

interface FileListProps {
  files: StagedFile[];
  onRemove: (index: number) => void;
  onAdd: () => void;
  t: Translations;
}

export function FileList({ files, onRemove, onAdd, t }: FileListProps) {
  return (
    <div style={{ maxHeight: "calc(100vh - 360px)", overflowY: "auto", paddingRight: 4 }}>
      <div className="flex flex-col gap-2">
        {files.map((f, i) => (
          <FileItem key={i} file={f} onRemove={() => onRemove(i)} />
        ))}
      </div>
      <button
        onClick={onAdd}
        className="mt-2.5 bg-transparent border-none text-sm text-ink-soft hover:text-ink-muted transition-colors duration-150 font-body cursor-pointer px-0 py-1"
      >
        {t.addMore}
      </button>
    </div>
  );
}
