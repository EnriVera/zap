import { Input } from "../../atoms/Input/Input";

interface FormFieldProps {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  placeholder?: string;
  type?: string;
  autoFocus?: boolean;
  error?: string;
}

export function FormField({
  label,
  value,
  onChange,
  onKeyDown,
  placeholder,
  type = "text",
  autoFocus,
  error,
}: FormFieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-ink-muted">{label}</label>
      )}
      <Input
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        type={type}
        autoFocus={autoFocus}
        error={!!error}
      />
      {error && <p className="text-xs text-danger">{error}</p>}
    </div>
  );
}
