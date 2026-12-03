/**
 * Design tokens untuk Cashflow Liquid Glass UI
 * Mirror dari CSS custom properties di globals.css
 * Dipakai untuk inline styles dan dynamic values yang tidak bisa dilakukan via Tailwind
 */

export const tokens = {
  // ── Border radius ───────────────────────────────────────────
  radius: {
    xs:   "6px",
    sm:   "10px",
    md:   "14px",
    lg:   "20px",
    xl:   "24px",
    "2xl": "28px",
    full: "9999px",
  },

  // ── Blur values ─────────────────────────────────────────────
  blur: {
    sm: "12px",
    md: "24px",
    lg: "40px",
  },

  // ── Duration ────────────────────────────────────────────────
  duration: {
    fast:   "150ms",
    normal: "220ms",
    slow:   "350ms",
  },

  // ── Easing ──────────────────────────────────────────────────
  ease: {
    spring: "cubic-bezier(0.34, 1.56, 0.64, 1)",
    smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
    out:    "cubic-bezier(0, 0, 0.2, 1)",
  },
} as const

/**
 * Glass surface inline style helper
 * Pakai saat Tailwind backdrop-blur tidak cukup (misal conditional blur)
 */
export function glassStyle(variant: "subtle" | "default" | "strong" = "default") {
  const blurMap = {
    subtle:  "12px",
    default: "24px",
    strong:  "40px",
  }
  return {
    backdropFilter:         `blur(${blurMap[variant]})`,
    WebkitBackdropFilter:   `blur(${blurMap[variant]})`,
  } as const
}

/**
 * Transition style helper — gunakan untuk transition yang consistent
 */
export function transitionStyle(
  props: string[] = ["all"],
  duration: keyof typeof tokens.duration = "normal",
  easing: keyof typeof tokens.ease = "smooth"
) {
  return {
    transition: props
      .map(p => `${p} ${tokens.duration[duration]} ${tokens.ease[easing]}`)
      .join(", "),
  } as const
}

/**
 * Wallet color palette — konsisten di semua halaman
 */
export const WALLET_COLORS = [
  { hex: "#3b82f6", label: "Biru",      tailwind: "blue"    },
  { hex: "#10b981", label: "Hijau",     tailwind: "emerald" },
  { hex: "#8b5cf6", label: "Ungu",      tailwind: "violet"  },
  { hex: "#f59e0b", label: "Kuning",    tailwind: "amber"   },
  { hex: "#ef4444", label: "Merah",     tailwind: "red"     },
  { hex: "#ec4899", label: "Pink",      tailwind: "pink"    },
  { hex: "#f97316", label: "Orange",    tailwind: "orange"  },
  { hex: "#06b6d4", label: "Cyan",      tailwind: "cyan"    },
  { hex: "#a1a1aa", label: "Abu-abu",   tailwind: "zinc"    },
  { hex: "#1e3a5f", label: "Biru tua",  tailwind: "navy"    },
] as const

/**
 * Type untuk warna wallet
 */
export type WalletColorHex = typeof WALLET_COLORS[number]["hex"]
