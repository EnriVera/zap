import type { StoredFile } from "../types/file";

export const mockFiles: StoredFile[] = [
  {
    id: "a1b2c3d",
    name: "Proyecto_Final.zip",
    size: 48_230_000,
    downloads: 14,
    date: new Date(2026, 3, 20),
    expiresAt: Date.now() + 86_400_000 * 5,
    url: "https://zap.io/d/a1b2c3d",
  },
  {
    id: "e4f5g6h",
    name: "Photos_Vacaciones.zip",
    size: 312_000_000,
    downloads: 3,
    date: new Date(2026, 3, 15),
    expiresAt: Date.now() + 86_400_000 * 2,
    url: "https://zap.io/d/e4f5g6h",
  },
  {
    id: "i7j8k9l",
    name: "Informe_Q1.pdf",
    size: 2_100_000,
    downloads: 27,
    date: new Date(2026, 2, 28),
    expiresAt: Date.now() - 86_400_000 * 2,
    url: "https://zap.io/d/i7j8k9l",
  },
  {
    id: "m0n1o2p",
    name: "Logo_Final_v3.fig",
    size: 8_700_000,
    downloads: 6,
    date: new Date(2026, 2, 10),
    expiresAt: Date.now() + 86_400_000 * 12,
    url: "https://zap.io/d/m0n1o2p",
  },
];
