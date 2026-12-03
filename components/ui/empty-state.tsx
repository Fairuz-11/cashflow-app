import { ReactNode } from "react"
import { cn } from "@/lib/cn"

interface EmptyStateProps {
  icon?:       ReactNode
  title:       string
  description?: string
  action?:     ReactNode
  className?:  string
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  className = "",
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center text-center px-6 py-14 gap-3",
        className
      )}
    >
      {icon && (
        <div className="flex h-14 w-14 items-center justify-center rounded-[20px] bg-[var(--glass-bg-strong)] text-[var(--text-tertiary)] mb-1">
          {icon}
        </div>
      )}
      <p className="text-sm font-semibold text-[var(--text-secondary)]">{title}</p>
      {description && (
        <p className="text-xs text-[var(--text-tertiary)] max-w-xs leading-relaxed">
          {description}
        </p>
      )}
      {action && <div className="mt-1">{action}</div>}
    </div>
  )
}
