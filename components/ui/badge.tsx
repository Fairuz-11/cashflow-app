import { ReactNode } from "react"
import { cn } from "@/lib/cn"

interface BadgeProps {
  children:   ReactNode
  variant?:   "default" | "positive" | "negative" | "warning" | "accent" | "glass"
  size?:      "sm" | "md"
  dot?:       boolean
  className?: string
}

export function Badge({
  children,
  variant  = "default",
  size     = "sm",
  dot      = false,
  className = "",
}: BadgeProps) {
  const variants = {
    default:  "bg-[var(--glass-bg-strong)] text-[var(--text-secondary)] border border-[var(--border)]",
    positive: "bg-[var(--positive-subtle)] text-[var(--positive)] border border-[color-mix(in_srgb,var(--positive)_30%,transparent)]",
    negative: "bg-[var(--negative-subtle)] text-[var(--negative)] border border-[color-mix(in_srgb,var(--negative)_30%,transparent)]",
    warning:  "bg-[var(--warning-subtle)] text-[var(--warning)] border border-[color-mix(in_srgb,var(--warning)_30%,transparent)]",
    accent:   "bg-[var(--accent-subtle)] text-[var(--accent)] border border-[color-mix(in_srgb,var(--accent)_30%,transparent)]",
    glass:    "glass-card-subtle text-[var(--text-secondary)]",
  }

  const sizes = {
    sm: "h-5 px-2 text-[10px] font-semibold tracking-wide rounded-full",
    md: "h-6 px-2.5 text-xs font-semibold rounded-full",
  }

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 uppercase",
        variants[variant],
        sizes[size],
        className
      )}
    >
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full shrink-0",
            variant === "positive" && "bg-[var(--positive)]",
            variant === "negative" && "bg-[var(--negative)]",
            variant === "warning"  && "bg-[var(--warning)]",
            variant === "accent"   && "bg-[var(--accent)]",
            variant === "default"  && "bg-[var(--text-tertiary)]",
            variant === "glass"    && "bg-[var(--text-tertiary)]"
          )}
        />
      )}
      {children}
    </span>
  )
}

/* Delta badge — naik/turun persentase */
interface DeltaBadgeProps {
  value:      number    // pct change, bisa negatif
  className?: string
}

export function DeltaBadge({ value, className = "" }: DeltaBadgeProps) {
  const isPositive = value >= 0
  const formatted  = `${isPositive ? "+" : ""}${value.toFixed(1)}%`

  return (
    <Badge
      variant={isPositive ? "positive" : "negative"}
      size="sm"
      className={className}
    >
      <svg
        className="h-2.5 w-2.5 shrink-0"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth={2.5}
          d={isPositive ? "M5 10l7-7m0 0l7 7m-7-7v18" : "M19 14l-7 7m0 0l-7-7m7 7V3"}
        />
      </svg>
      {formatted}
    </Badge>
  )
}
