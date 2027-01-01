"use client"

import { cn } from "@/lib/cn"

interface FilterChip<T extends string> {
  value: T
  label: string
}

interface FilterChipsProps<T extends string> {
  chips:     FilterChip<T>[]
  value:     T
  onChange:  (v: T) => void
  className?: string
}

export function FilterChips<T extends string>({
  chips,
  value,
  onChange,
  className = "",
}: FilterChipsProps<T>) {
  return (
    <div
      className={cn(
        "flex gap-1.5 overflow-x-auto pb-0.5",
        "scrollbar-none [-ms-overflow-style:none] [scrollbar-width:none]",
        className
      )}
      role="group"
      aria-label="Filter rentang waktu"
    >
      {chips.map(chip => (
        <button
          key={chip.value}
          onClick={() => onChange(chip.value)}
          aria-pressed={value === chip.value}
          className={cn(
            "shrink-0 whitespace-nowrap px-3 py-1.5 text-xs font-semibold rounded-full",
            "transition-all duration-[150ms] press-effect",
            value === chip.value
              ? "bg-[var(--text-primary)] text-[var(--text-inverse)]"
              : "bg-[var(--glass-bg)] border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          )}
        >
          {chip.label}
        </button>
      ))}
    </div>
  )
}
