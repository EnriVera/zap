import { useRef } from "react";

interface OTPInputProps {
  value: string;
  onChange: (v: string) => void;
}

export function OTPInput({ value, onChange }: OTPInputProps) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = value.padEnd(6, "").split("").slice(0, 6);

  const handleKey = (i: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace") {
      const next = value.slice(0, i ? i : 0);
      onChange(next.slice(0, -1) || "");
      if (i > 0) refs.current[i - 1]?.focus();
    } else if (/^\d$/.test(e.key)) {
      const arr = value.split("").slice(0, 6);
      arr[i] = e.key;
      const joined = arr.join("").slice(0, 6);
      onChange(joined);
      if (i < 5) refs.current[i + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    onChange(pasted);
    const nextFocus = Math.min(pasted.length, 5);
    setTimeout(() => refs.current[nextFocus]?.focus(), 0);
  };

  return (
    <div className="flex gap-2 w-full">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <input
          key={i}
          ref={(el) => { refs.current[i] = el; }}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={digits[i] || ""}
          onKeyDown={(e) => handleKey(i, e)}
          onPaste={handlePaste}
          onChange={() => {}}
          className={`flex-1 min-w-0 h-13 text-center text-xl font-semibold font-body rounded-xl border bg-surface text-ink outline-none transition-colors duration-150 cursor-text ${
            digits[i] ? "border-ink" : "border-line-strong"
          } focus:border-ink`}
        />
      ))}
    </div>
  );
}
