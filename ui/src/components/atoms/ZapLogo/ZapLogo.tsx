interface ZapLogoProps {
  size?: number;
}

export function ZapLogo({ size = 26 }: ZapLogoProps) {
  return (
    <span
      className="font-display font-extrabold leading-none select-none tracking-tight"
      style={{ fontSize: size }}
    >
      zap
      <span className="text-accent" style={{ marginLeft: 1 }}>
        .
      </span>
    </span>
  );
}
