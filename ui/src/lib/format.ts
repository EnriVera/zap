import type { Translations } from "../i18n/translations";

export function fmtSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function fmtDate(d: Date): string {
  return d.toLocaleDateString(undefined, {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function expiryText(expiresAt: number, t: Translations): string {
  const diff = expiresAt - Date.now();
  if (diff <= 0) return t.expired;
  const days = Math.floor(diff / 86_400_000);
  const hrs = Math.floor((diff % 86_400_000) / 3_600_000);
  if (days > 0) return t.expires(`${days}d`);
  return t.expires(`${hrs}h`);
}

export function randomId(): string {
  return Math.random().toString(36).slice(2, 9);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
