import { getIconPath } from "@/lib/wallet-config"

interface WalletIconProps {
  icon:  string | null
  color: string | null
  size?: "sm" | "md" | "lg"
  className?: string
}

const SIZE_MAP = {
  sm: { outer: "h-8 w-8",   svg: "h-4 w-4" },
  md: { outer: "h-10 w-10", svg: "h-5 w-5" },
  lg: { outer: "h-14 w-14", svg: "h-7 w-7" },
}

export function WalletIcon({ icon, color, size = "md", className = "" }: WalletIconProps) {
  const { outer, svg } = SIZE_MAP[size]
  const bg    = color ?? "#64748b"
  const path  = getIconPath(icon)

  return (
    <div
      className={`${outer} flex items-center justify-center rounded-xl shrink-0 ${className}`}
      style={{ backgroundColor: bg + "22" }}   /* 13% opacity background */
    >
      <svg
        className={svg}
        fill="none"
        stroke={bg}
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
