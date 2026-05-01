import { Grilla } from "../Grilla/Grilla";
import { Lista } from "../Lista/Lista";
import type { DashboardItem } from "../../../types/file";
import type { Translations } from "../../../i18n/translations";

interface VistaProps {
  items: DashboardItem[];
  loading?: boolean;
  copied: string | null;
  onCopy: (id: string, url: string) => void;
  t: Translations;
}

export function Vista({ items, loading, copied, onCopy, t }: VistaProps) {
  if (loading) {
    return <div className="text-center py-20 text-ink-soft text-sm">{t.processing}</div>;
  }
  if (items.length === 0) {
    return <div className="text-center py-20 text-ink-soft text-sm">{t.noFilesOrFolders}</div>;
  }

  return (
    <>
      <div className="hidden md:block">
        <Grilla items={items} copied={copied} onCopy={onCopy} t={t} />
      </div>
      <div className="block md:hidden">
        <Lista items={items} copied={copied} onCopy={onCopy} t={t} />
      </div>
    </>
  );
}