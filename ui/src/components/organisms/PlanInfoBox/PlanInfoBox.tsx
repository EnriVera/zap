import { PlanItem } from "../../molecules/PlanItem/PlanItem";
import { IconDownload } from "../../atoms/icons/IconDownload";
import { IconClock } from "../../atoms/icons/IconClock";
import type { Translations } from "../../../i18n/translations";

interface PlanInfoBoxProps {
  t: Translations;
}

export function PlanInfoBox({ t }: PlanInfoBoxProps) {
  return (
    <div className="mt-5 bg-surface rounded-[14px] px-5 py-4 shadow-[0_1px_4px_rgba(28,25,23,0.05)]">
      <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">
        <span className="text-xs text-ink-soft font-medium tracking-widest uppercase shrink-0">
          {t.yourPlan}
        </span>
        <div className="hidden sm:block w-px h-7 bg-line shrink-0" />
        <PlanItem icon={<IconDownload />} label={t.planMaxDownloads} />
        <PlanItem icon={<IconClock />} label={t.planLinkValid} />
      </div>
    </div>
  );
}
