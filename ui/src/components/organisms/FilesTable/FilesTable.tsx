import { FileIcon } from "../../atoms/FileIcon/FileIcon";
import { Badge } from "../../atoms/Badge/Badge";
import { CopyLinkButton } from "../../molecules/CopyLinkButton/CopyLinkButton";
import { InlineDropRow } from "../InlineDropRow/InlineDropRow";
import { IconDownload } from "../../atoms/icons/IconDownload";
import { fmtDate, fmtSize, expiryText, randomId } from "../../../lib/format";
import type { StoredFile } from "../../../types/file";
import type { Translations } from "../../../i18n/translations";

interface FilesTableProps {
  files: StoredFile[];
  loading?: boolean;
  copied: string | null;
  onCopy: (id: string, url: string) => void;
  onAddFiles: (files: File[]) => void;
  t: Translations;
}

const COLS = (t: Translations) => [
  t.colName,
  t.colDate,
  t.colSize,
  t.colDownloads,
  t.colExpires,
  t.colUrl,
];

export function FilesTable({ files, loading, copied, onCopy, onAddFiles, t }: FilesTableProps) {
  if (loading) {
    return (
      <div className="text-center py-20 text-ink-soft text-sm">{t.processing}</div>
    );
  }
  if (files.length === 0) {
    return (
      <div className="text-center py-20 text-ink-soft text-sm">{t.noFiles}</div>
    );
  }

  return (
    <div className="bg-surface rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(28,25,23,0.06),0_1px_3px_rgba(28,25,23,0.04)]">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-fill">
            {COLS(t).map((col, i) => (
              <th
                key={col}
                className={`text-left text-[11px] font-semibold text-ink-soft tracking-widest uppercase whitespace-nowrap ${
                  i === 0 ? "px-6 py-4" : "px-5 py-4"
                }`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {files.map((f, i) => {
            const downloadLimitReached = f.downloads >= 10;
            const expired = f.expiresAt < Date.now() || downloadLimitReached;
            const expiry = downloadLimitReached ? t.expired : expiryText(f.expiresAt, t);
            return (
              <tr
                key={f.id}
                className={`transition-colors duration-100 hover:bg-bg-mute ${
                  i < files.length - 1 ? "border-b border-bg" : ""
                }`}
              >
                <td className="pl-6 pr-5 py-4 max-w-[200px]">
                  <div className="flex items-center gap-2.5">
                    <FileIcon name={f.name} />
                    <span className="text-sm text-ink truncate max-w-[160px]">
                      {f.name}
                    </span>
                  </div>
                </td>
                <td className="px-5 py-4 text-sm text-ink-muted whitespace-nowrap">
                  {fmtDate(f.date)}
                </td>
                <td className="px-5 py-4 text-sm text-ink-muted whitespace-nowrap">
                  {fmtSize(f.size)}
                </td>
                <td className="px-5 py-4 text-sm text-ink-muted">
                  <span className="inline-flex items-center gap-1.5 text-ink-soft">
                    <IconDownload />
                    {f.downloads}
                  </span>
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  <Badge variant={expired ? "danger" : "default"}>{expiry}</Badge>
                </td>
                <td className="pr-6 pl-5 py-4">
                  <CopyLinkButton
                    url={f.url}
                    copied={copied === f.id}
                    disabled={expired}
                    labelCopy={t.copy}
                    labelCopied={t.copied}
                    onClick={() => onCopy(f.id, f.url)}
                  />
                </td>
              </tr>
            );
          })}
          <InlineDropRow
            t={t}
            colSpan={6}
            onFiles={(newFiles) => {
              onAddFiles(newFiles);
            }}
          />
        </tbody>
      </table>
    </div>
  );
}
