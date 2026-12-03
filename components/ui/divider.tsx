import { cn } from "@/lib/cn"

interface DividerProps {
  orientation?: "horizontal" | "vertical"
  className?:   string
  label?:       string
}

export function Divider({
  orientation = "horizontal",
  className   = "",
  label,
}: DividerProps) {
  if (orientation === "vertical") {
    return (
      <div
        className={cn(
          "w-px self-stretch bg-[var(--border-subtle)]",
          className
        )}
        aria-hidden="true"
      />
    )
  }

  if (label) {
    return (
      <div className={cn("flex items-center gap-3", className)}>
        <div className="flex-1 h-px bg-[var(--border-subtle)]" />
        <span className="text-xs text-[var(--text-tertiary)] font-medium shrink-0">
          {label}
        </span>
        <div className="flex-1 h-px bg-[var(--border-subtle)]" />
      </div>
    )
  }

  return (
    <div
      className={cn("h-px w-full bg-[var(--border-subtle)]", className)}
      aria-hidden="true"
    />
  )
}
