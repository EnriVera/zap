import type { ReactNode } from "react";

interface PlanItemProps {
  icon: ReactNode;
  label: string;
}

export function PlanItem({ icon, label }: PlanItemProps) {
  return (
    <div className="flex items-center gap-2 text-ink-muted">
      <span className="text-ink-soft flex items-center">{icon}</span>
      <span className="text-sm">{label}</span>
    </div>
  );
}
