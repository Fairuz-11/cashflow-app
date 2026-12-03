import { getIconPath } from "@/lib/wallet-config"
import { cn } from "@/lib/cn"

interface WalletIconProps {
  icon:       string | null
  color:      string | null
  size?:      "xs" | "sm" | "md" | "lg"
  className?: string
}

const SIZE_MAP = {
  xs: { outer: "h-7 w-7",   inner: "rounded-[8px]",  svg: "h-3.5 w-3.5" },
  sm: { outer: "h-9 w-9",   inner: "rounded-[10px]", svg: "h-4 w-4"   },
  md: { outer: "h-11 w-11", inner: "rounded-[12px]", svg: "h-5 w-5"   },
  lg: { outer: "h-16 w-16", inner: "rounded-[18px]", svg: "h-8 w-8"   },
}

export function WalletIcon({ icon, color, size = "md", className = "" }: WalletIconProps) {
  const { outer, inner, svg } = SIZE_MAP[size]
  const c    = color ?? "#64748b"
  const path = getIconPath(icon)

  /* 15% opacity tinted background — works for both dark and light */
  const bgStyle = {
    backgroundColor: c + "26",   // hex 26 = 15% opacity
    border: `1px solid ${c}30`,  // hex 30 = 19% opacity
  }

  return (
    <div
      className={cn("flex items-center justify-center shrink-0", outer, inner, className)}
      style={bgStyle}
    >
      <svg
        className={svg}
        fill="none"
        stroke={c}
        viewBox="0 0 24 24"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={path} />
      </svg>
    </div>
  )
}
