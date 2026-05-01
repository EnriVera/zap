import { FileIcon } from "../../atoms/FileIcon/FileIcon";
import { Badge } from "../../atoms/Badge/Badge";
import { CopyLinkButton } from "../../molecules/CopyLinkButton/CopyLinkButton";
import { IconDownload } from "../../atoms/icons/IconDownload";
import { fmtDate, fmtSize, expiryText } from "../../../lib/format";
import type { DashboardItem, StoredFile } from "../../../types/file";
import type { Translations } from "../../../i18n/translations";

interface ListaProps {
  items: DashboardItem[];
  copied: string | null;
  onCopy: (id: string, url: string) => void;
  t: Translations;
}

export function Lista({ items, copied, onCopy, t }: ListaProps) {
  const files = items as StoredFile[];

  return (
    <div className="bg-surface rounded-2xl overflow-hidden shadow-[0_2px_12px_rgba(28,25,23,0.06),0_1px_3px_rgba(28,25,23,0.04)]">
      {files.map((f, i) => {
        const downloadLimitReached = f.downloads >= 10;
        const expired = f.expiresAt < Date.now() || downloadLimitReached;
        const expiry = downloadLimitReached ? t.expired : expiryText(f.expiresAt, t);
        return (
          <div
            key={f.id}
            className={`flex items-center gap-3 px-4 py-3.5 ${i < files.length - 1 ? "border-b border-bg" : ""}`}
          >
            {/* ICONO */}
            <div className="shrink-0">
              <FileIcon name={f.name} />
            </div>

            {/* HEADER + TITLE + FOOTER */}
            <div className="flex-1 min-w-0">
              {/* HEADER */}
              <div className="text-xs text-ink-soft mb-0.5">
                {fmtDate(f.date)} · {fmtSize(f.size)}
              </div>
              {/* TITLE */}
              <div className="text-sm text-ink font-medium truncate">{f.name}</div>
              {/* FOOTER */}
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1 text-xs text-ink-soft">
                  <IconDownload />
                  {f.downloads}
                </span>
                <Badge variant={expired ? "danger" : "default"}>{expiry}</Badge>
              </div>
            </div>

            {/* DER */}
            <div className="shrink-0">
              <CopyLinkButton
                url={f.url}
                copied={copied === f.id}
                disabled={expired}
                labelCopy={t.copy}
                labelCopied={t.copied}
                onClick={() => onCopy(f.id, f.url)}
                iconOnly
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}