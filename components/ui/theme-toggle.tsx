"use client"

import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { cn } from "@/lib/cn"

interface ThemeToggleProps {
  className?: string
  size?:      "sm" | "md"
}

export function ThemeToggle({ className = "", size = "md" }: ThemeToggleProps) {
  const { theme, setTheme, resolvedTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  /* Hindari hydration mismatch — render setelah mount */
  useEffect(() => { setMounted(true) }, [])

  if (!mounted) {
    /* Placeholder dengan ukuran sama agar tidak layout shift */
    return (
      <div
        className={cn(
          "rounded-full bg-[var(--glass-bg)] border border-[var(--border)]",
          size === "md" ? "h-9 w-9" : "h-7 w-7",
          className
        )}
        aria-hidden="true"
      />
    )
  }

  const isDark = resolvedTheme === "dark"

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Aktifkan mode terang" : "Aktifkan mode gelap"}
      className={cn(
        "flex items-center justify-center rounded-full",
        "bg-[var(--glass-bg)] border border-[var(--border)]",
        "text-[var(--text-secondary)]",
        "hover:bg-[var(--glass-bg-strong)] hover:text-[var(--text-primary)]",
        "hover:border-[var(--border-strong)]",
        "transition-all duration-[150ms] press-effect",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
        size === "md" ? "h-9 w-9" : "h-7 w-7",
        className
      )}
    >
      {isDark ? (
        /* Sun icon */
        <svg
          className={size === "md" ? "h-4 w-4" : "h-3.5 w-3.5"}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          strokeWidth={2}
        >
          <circle cx="12" cy="12" r="4" />
          <path
            strokeLinecap="round"
            d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"
          />
        </svg>
      ) : (
        /* Moon icon */
        <svg
          className={size === "md" ? "h-4 w-4" : "h-3.5 w-3.5"}
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
          />
        </svg>
      )}
    </button>
  )
}

/* ── Inline segment toggle (3-way: dark / system / light) ──────── */
export function ThemeSegment({ className = "" }: { className?: string }) {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => { setMounted(true) }, [])

  if (!mounted) return null

  const options = [
    { value: "dark",   label: "Gelap",   icon: "🌙" },
    { value: "system", label: "Sistem",  icon: "⚙️" },
    { value: "light",  label: "Terang",  icon: "☀️" },
  ] as const

  return (
    <div
      className={cn(
        "flex items-center gap-1 p-1 rounded-full",
        "bg-[var(--glass-bg)] border border-[var(--border)]",
        className
      )}
    >
      {options.map(opt => (
        <button
          key={opt.value}
          onClick={() => setTheme(opt.value)}
          className={cn(
            "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold",
            "transition-all duration-[150ms] press-effect",
            theme === opt.value
              ? "bg-[var(--text-primary)] text-[var(--text-inverse)]"
              : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
          )}
        >
          <span>{opt.icon}</span>
          {opt.label}
        </button>
      ))}
    </div>
  )
}
