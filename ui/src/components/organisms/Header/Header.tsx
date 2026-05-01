import type { ReactNode } from "react";
import { ZapLogo } from "../../atoms/ZapLogo/ZapLogo";

interface HeaderProps {
  logoSize?: number;
  right?: ReactNode;
}

export function Header({ logoSize = 26, right }: HeaderProps) {
  return (
    <header className="px-4 sm:px-10 py-4 sm:py-5 flex items-center justify-between shrink-0">
      <ZapLogo size={logoSize} />
      {right && <div className="flex items-center gap-2 sm:gap-3">{right}</div>}
    </header>
  );
}
