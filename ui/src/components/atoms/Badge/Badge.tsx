import type { ReactNode } from "react";

type BadgeVariant = "default" | "danger" | "success";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
}

const variants: Record<BadgeVariant, string> = {
  default: "bg-accent-bg text-accent-deep",
  danger: "bg-danger-bg text-danger",
  success: "bg-success-bg text-success-deep",
};

export function Badge({ variant = "default", children }: BadgeProps) {
  return (
    <span
      className={`inline-block px-2 py-0.5 rounded-md text-xs font-medium ${variants[variant]}`}
    >
      {children}
    </span>
  );
}
