import type { WalletType } from "@/types/wallet"

/** Warna pilihan untuk wallet */
export const WALLET_COLORS = [
  { hex: "#0ea5e9", label: "Biru"       },
  { hex: "#10b981", label: "Hijau"      },
  { hex: "#f59e0b", label: "Kuning"     },
  { hex: "#ef4444", label: "Merah"      },
  { hex: "#8b5cf6", label: "Ungu"       },
  { hex: "#ec4899", label: "Pink"       },
  { hex: "#f97316", label: "Orange"     },
  { hex: "#06b6d4", label: "Cyan"       },
  { hex: "#64748b", label: "Abu-abu"    },
  { hex: "#0f172a", label: "Hitam"      },
]

/** Ikon pilihan untuk wallet (nama + SVG path) */
export const WALLET_ICONS: { name: string; label: string; path: string }[] = [
  {
    name:  "wallet",
    label: "Dompet",
    path:  "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
  },
  {
    name:  "bank",
    label: "Bank",
    path:  "M8 14v3m4-3v3m4-3v3M3 21h18M3 10h18M3 7l9-4 9 4M4 10h16v11H4V10z",
  },
  {
    name:  "phone",
    label: "E-Wallet",
    path:  "M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z",
  },
  {
    name:  "cash",
    label: "Uang Cash",
    path:  "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z",
  },
  {
    name:  "credit-card",
    label: "Kartu",
    path:  "M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z",
  },
  {
    name:  "piggy-bank",
    label: "Tabungan",
    path:  "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    name:  "shopping-bag",
    label: "Belanja",
    path:  "M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z",
  },
  {
    name:  "briefcase",
    label: "Bisnis",
    path:  "M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z",
  },
]

/** Default icon per wallet type */
export const DEFAULT_ICON: Record<WalletType, string> = {
  cash:     "cash",
  bank:     "bank",
  e_wallet: "phone",
  other:    "wallet",
}

/** Default color per wallet type */
export const DEFAULT_COLOR: Record<WalletType, string> = {
  cash:     "#10b981",
  bank:     "#0ea5e9",
  e_wallet: "#8b5cf6",
  other:    "#64748b",
}

/** Label wallet type */
export const WALLET_TYPE_LABELS: Record<WalletType, string> = {
  cash:     "Cash",
  bank:     "Bank",
  e_wallet: "E-Wallet",
  other:    "Lainnya",
}

/** Render SVG icon berdasarkan nama */
export function getIconPath(name: string | null): string {
  const found = WALLET_ICONS.find(i => i.name === name)
  return found?.path ?? WALLET_ICONS[0].path
}
