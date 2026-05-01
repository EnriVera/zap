import type { ReactNode } from "react";
import { Spinner } from "../Spinner/Spinner";

type Variant = "primary" | "ghost" | "subtle";
type Size = "sm" | "md";

interface ButtonProps {
  variant?: Variant;
  size?: Size;
  icon?: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  children: ReactNode;
  fullWidth?: boolean;
}

const base =
  "inline-flex items-center justify-center gap-2 font-body font-semibold transition-all duration-150 ease-out cursor-pointer disabled:cursor-default select-none";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-ink border-none rounded-xl hover:opacity-90 disabled:bg-line-strong disabled:text-ink-disabled",
  ghost:
    "bg-transparent text-ink-muted border border-line-stronger rounded-lg hover:border-ink hover:text-ink disabled:opacity-40",
  subtle:
    "bg-transparent text-ink-soft border-none rounded-lg hover:text-ink-muted disabled:opacity-40",
};

const sizes: Record<Size, string> = {
  sm: "text-xs px-3 py-1.5",
  md: "text-sm px-4 py-2",
};

export function Button({
  variant = "primary",
  size = "md",
  icon,
  loading = false,
  disabled = false,
  onClick,
  type = "button",
  children,
  fullWidth = false,
}: ButtonProps) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? "w-full" : ""}`}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}
