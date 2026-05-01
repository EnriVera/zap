interface InputProps {
  value: string;
  onChange: (v: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  autoFocus?: boolean;
  error?: boolean;
}

export function Input({
  value,
  onChange,
  onKeyDown,
  placeholder,
  type = "text",
  autoFocus,
  error = false,
}: InputProps) {
  return (
    <input
      type={type}
      value={value}
      autoFocus={autoFocus}
      placeholder={placeholder}
      onChange={(e) => onChange(e.target.value)}
      onKeyDown={onKeyDown}
      className={`w-full px-4 py-3 rounded-xl text-sm font-body bg-surface text-ink outline-none transition-colors duration-150 border focus:border-ink ${
        error
          ? "border-danger"
          : "border-line-strong hover:border-line-stronger focus:border-ink"
      }`}
    />
  );
}
