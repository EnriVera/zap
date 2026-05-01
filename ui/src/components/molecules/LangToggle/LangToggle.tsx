import type { Lang } from "../../../i18n/translations";

interface LangToggleProps {
  lang: Lang;
  toggle: () => void;
  label: string;
}

export function LangToggle({ toggle, label }: LangToggleProps) {
  return (
    <button
      onClick={toggle}
      className="border border-line-stronger text-ink-muted text-xs font-semibold font-body tracking-wider px-3 py-1.5 rounded-lg transition-all duration-150 hover:border-ink hover:text-ink cursor-pointer"
    >
      {label}
    </button>
  );
}
