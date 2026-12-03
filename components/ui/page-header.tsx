import { ReactNode } from "react"
import { cn } from "@/lib/cn"

interface PageHeaderProps {
  eyebrow?:   string    // kecil di atas (opsional)
  title:      string
  subtitle?:  string
  action?:    ReactNode
  className?: string
}

export function PageHeader({
  eyebrow,
  title,
  subtitle,
  action,
  className = "",
}: PageHeaderProps) {
  return (
    <div className={cn("flex items-start justify-between gap-4", className)}>
      <div className="min-w-0">
        {eyebrow && (
          <p className="text-[11px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)] mb-0.5">
            {eyebrow}
          </p>
        )}
        <h1 className="text-xl font-bold text-[var(--text-primary)] sm:text-2xl truncate">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-0.5 text-sm text-[var(--text-tertiary)]">
            {subtitle}
          </p>
        )}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  )
}

/* Back button untuk sub-pages */
interface BackButtonProps {
  label?:    string
  onClick?:  () => void
  href?:     string
  className?: string
}

export function BackButton({ label = "Kembali", onClick, className = "" }: BackButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex items-center gap-1.5 text-sm font-medium text-[var(--text-tertiary)]",
        "hover:text-[var(--text-primary)] transition-colors duration-150",
        "press-effect",
        className
      )}
    >
      <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
      </svg>
      {label}
    </button>
  )
}
