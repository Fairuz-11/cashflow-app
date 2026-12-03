import { ReactNode, HTMLAttributes, forwardRef } from "react"
import { cn } from "@/lib/cn"

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  children:  ReactNode
  variant?:  "default" | "strong" | "subtle" | "flat"
  radius?:   "md" | "lg" | "xl" | "2xl"
  padding?:  "none" | "sm" | "md" | "lg"
  shimmer?:  boolean   // top highlight line
  noise?:    boolean   // grain texture
  hover?:    boolean   // subtle lift on hover
}

const radiusMap = {
  md:   "rounded-[14px]",
  lg:   "rounded-[20px]",
  xl:   "rounded-[24px]",
  "2xl": "rounded-[28px]",
}

const paddingMap = {
  none: "",
  sm:   "p-3",
  md:   "p-5",
  lg:   "p-6",
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  (
    {
      children,
      variant  = "default",
      radius   = "xl",
      padding  = "none",
      shimmer  = false,
      noise    = false,
      hover    = false,
      className = "",
      ...props
    },
    ref
  ) => {
    const variantClass = {
      default: "glass-card",
      strong:  "glass-card-strong",
      subtle:  "glass-card-subtle",
      flat:    "bg-[var(--bg-elevated)] border border-[var(--border)]",
    }[variant]

    return (
      <div
        ref={ref}
        className={cn(
          variantClass,
          radiusMap[radius],
          paddingMap[padding],
          shimmer && "glass-shimmer",
          noise   && "glass-noise",
          hover   && "card-hover cursor-pointer",
          "relative overflow-hidden",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

GlassCard.displayName = "GlassCard"

/* Sub-components */
export function GlassCardHeader({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]",
        className
      )}
    >
      {children}
    </div>
  )
}

export function GlassCardContent({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <div className={cn("px-5 py-4", className)}>
      {children}
    </div>
  )
}

export function GlassCardTitle({
  children,
  className = "",
}: {
  children: ReactNode
  className?: string
}) {
  return (
    <p
      className={cn(
        "text-sm font-semibold text-[var(--text-primary)]",
        className
      )}
    >
      {children}
    </p>
  )
}
