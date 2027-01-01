import { ReactNode } from "react"
import Link from "next/link"
import { cn } from "@/lib/cn"

interface PageHeaderProps {
  eyebrow?:   string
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
  label?:     string
  onClick?:   () => void
  href?:      string
  className?: string
}

const backButtonClass = (className: string) => cn(
  "flex items-center gap-1.5 text-sm font-medium text-[var(--text-tertiary)]",
  "hover:text-[var(--text-primary)] transition-colors duration-150",
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:rounded-[6px]",
  "press-effect",
  className
)

const BackIcon = () => (
  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
  </svg>
)

export function BackButton({ label = "Kembali", onClick, href, className = "" }: BackButtonProps) {
  if (href) {
    return (
      <Link href={href} className={backButtonClass(className)}>
        <BackIcon />
        {label}
      </Link>
    )
  }
  return (
    <button onClick={onClick} className={backButtonClass(className)}>
      <BackIcon />
      {label}
    </button>
  )
}
