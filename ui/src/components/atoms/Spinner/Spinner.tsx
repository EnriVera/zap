interface SpinnerProps {
  size?: number;
}

export function Spinner({ size = 16 }: SpinnerProps) {
  return (
    <span
      className="animate-spin-fast inline-block rounded-full border-2 border-ink-disabled border-t-transparent"
      style={{ width: size, height: size }}
    />
  );
}
