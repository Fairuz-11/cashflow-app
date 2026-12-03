import { ButtonHTMLAttributes, ReactNode, forwardRef } from "react"
import { cn } from "@/lib/cn"

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children:  ReactNode
  variant?:  "primary" | "glass" | "ghost" | "danger" | "positive"
  size?:     "xs" | "sm" | "md" | "lg" | "icon"
  fullWidth?: boolean
  loading?:  boolean
  leftIcon?:  ReactNode
  rightIcon?: ReactNode
}

export const GlassButton = forwardRef<HTMLButtonElement, GlassButtonProps>(
  (
    {
      children,
      variant   = "glass",
      size      = "md",
      fullWidth = false,
      loading   = false,
      leftIcon,
      rightIcon,
      disabled,
      className = "",
      ...props
    },
    ref
  ) => {
    const base = [
      "inline-flex items-center justify-center gap-2",
      "font-semibold select-none",
      "transition-all duration-[150ms] ease-out",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-1 focus-visible:ring-offset-transparent",
      "disabled:opacity-40 disabled:cursor-not-allowed",
      "press-effect",
    ]

    const variants = {
      primary: [
        "bg-[var(--accent)] text-white",
        "hover:bg-[var(--accent-hover)]",
        "shadow-[0_4px_16px_rgba(59,130,246,0.3)]",
        "hover:shadow-[0_6px_20px_rgba(59,130,246,0.4)]",
      ],
      glass: [
        "bg-[var(--glass-bg)] text-[var(--text-primary)]",
        "border border-[var(--glass-border)]",
        "backdrop-blur-[var(--blur-glass-sm)]",
        "hover:bg-[var(--glass-bg-strong)] hover:border-[var(--border-strong)]",
      ],
      ghost: [
        "bg-transparent text-[var(--text-secondary)]",
        "hover:bg-[var(--glass-bg)] hover:text-[var(--text-primary)]",
      ],
      danger: [
        "bg-[var(--negative-subtle)] text-[var(--negative)]",
        "border border-[color-mix(in_srgb,var(--negative)_25%,transparent)]",
        "hover:bg-[var(--negative)] hover:text-white",
      ],
      positive: [
        "bg-[var(--positive-subtle)] text-[var(--positive)]",
        "border border-[color-mix(in_srgb,var(--positive)_25%,transparent)]",
        "hover:bg-[var(--positive)] hover:text-white",
      ],
    }

    const sizes = {
      xs:   "h-7  px-2.5 text-xs  rounded-[8px]",
      sm:   "h-8  px-3   text-sm  rounded-[10px]",
      md:   "h-10 px-4   text-sm  rounded-[12px]",
      lg:   "h-12 px-5   text-base rounded-[14px]",
      icon: "h-10 w-10          rounded-[12px]",
    }

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          ...base,
          ...variants[variant],
          sizes[size],
          fullWidth && "w-full",
          className
        )}
        {...props}
      >
        {loading ? (
          <>
            <Spinner size={size === "lg" ? "md" : "sm"} />
            {children}
          </>
        ) : (
          <>
            {leftIcon}
            {children}
            {rightIcon}
          </>
        )}
      </button>
    )
  }
)

GlassButton.displayName = "GlassButton"

/* Spinner sub-component */
function Spinner({ size = "sm" }: { size?: "sm" | "md" }) {
  const s = size === "md" ? "h-4 w-4" : "h-3.5 w-3.5"
  return (
    <svg
      className={cn(s, "animate-spin")}
      viewBox="0 0 24 24"
      fill="none"
    >
      <circle
        className="opacity-25"
        cx="12" cy="12" r="10"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  )
}

/* Icon button shorthand */
export function IconButton({
  children,
  className = "",
  ...props
}: Omit<GlassButtonProps, "size">) {
  return (
    <GlassButton size="icon" variant="ghost" className={className} {...props}>
      {children}
    </GlassButton>
  )
}
