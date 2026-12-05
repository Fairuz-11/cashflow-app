import { ButtonHTMLAttributes, ReactNode } from "react"

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children:   ReactNode
  variant?:   "primary" | "secondary" | "danger" | "ghost"
  size?:      "sm" | "md" | "lg"
  fullWidth?: boolean
}

/**
 * Legacy Button — backward compat.
 * New code should use GlassButton from glass-button.tsx.
 */
export function Button({
  children,
  variant   = "primary",
  size      = "md",
  fullWidth = false,
  className = "",
  disabled,
  ...props
}: ButtonProps) {
  const base = "font-semibold rounded-[12px] transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed press-effect"

  const variants = {
    primary:   "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]",
    secondary: "bg-[var(--glass-bg-strong)] text-[var(--text-primary)] border border-[var(--border)] hover:bg-[var(--glass-bg-strong)] hover:border-[var(--border-strong)]",
    danger:    "bg-[var(--negative-subtle)] text-[var(--negative)] border border-[color-mix(in_srgb,var(--negative)_25%,transparent)] hover:bg-[var(--negative)] hover:text-white",
    ghost:     "bg-transparent text-[var(--text-secondary)] hover:bg-[var(--glass-bg)] hover:text-[var(--text-primary)]",
  }

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-sm",
    lg: "px-5 py-2.5 text-base",
  }

  return (
    <button
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  )
}
