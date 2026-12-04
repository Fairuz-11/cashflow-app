"use client"

import { useRef, useEffect, useCallback } from "react"
import { cn } from "@/lib/cn"

interface TransactionSearchBarProps {
  value:        string
  onChange:     (v: string) => void
  onClear:      () => void
  isSearching?: boolean
  totalMatches?: number
  hasQuery?:    boolean
  placeholder?: string
  accentColor?: "emerald" | "red"
}

export function TransactionSearchBar({
  value,
  onChange,
  onClear,
  isSearching  = false,
  totalMatches,
  hasQuery     = false,
  placeholder  = "Cari transaksi...",
  accentColor  = "emerald",
}: TransactionSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    const tag = document.activeElement?.tagName
    if (tag === "INPUT" || tag === "TEXTAREA") {
      if (e.key === "Escape" && document.activeElement === inputRef.current) {
        e.preventDefault()
        onClear()
        inputRef.current?.blur()
      }
      return
    }
    if (e.key === "/" && !e.ctrlKey && !e.metaKey) {
      e.preventDefault()
      inputRef.current?.focus()
    }
  }, [onClear])

  useEffect(() => {
    document.addEventListener("keydown", handleKeyDown)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [handleKeyDown])

  const accentVar = accentColor === "emerald" ? "var(--positive)" : "var(--negative)"

  return (
    <div className="relative flex-1">
      {/* Left icon */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
        {isSearching ? (
          <div className="h-3.5 w-3.5 rounded-full border-2 border-[var(--border-strong)] border-t-[var(--text-tertiary)] animate-spin" />
        ) : (
          <svg className="h-3.5 w-3.5 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        )}
      </div>

      {/* Input */}
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "h-9 w-full rounded-[12px] border bg-[var(--glass-bg)]",
          "pl-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-disabled)]",
          "outline-none transition-all duration-150",
          "border-[var(--border)] hover:border-[var(--border-strong)]",
          "focus:border-[var(--accent)] focus:shadow-[0_0_0_3px_var(--accent-subtle)]",
          value ? "pr-24" : "pr-16"
        )}
      />

      {/* Right side */}
      <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
        {/* Count */}
        {hasQuery && !isSearching && totalMatches !== undefined && (
          <span className="text-[11px] font-semibold tabular-nums" style={{ color: accentVar }}>
            {totalMatches}
          </span>
        )}

        {/* Clear */}
        {value && (
          <button onClick={onClear}
            className="flex h-5 w-5 items-center justify-center rounded-[6px] text-[var(--text-tertiary)] hover:bg-[var(--glass-bg-strong)] hover:text-[var(--text-primary)] transition-colors"
            aria-label="Hapus pencarian">
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* Shortcut hint — desktop only */}
        {!value && (
          <kbd className="hidden sm:flex items-center rounded-[6px] border border-[var(--border)] bg-[var(--glass-bg-strong)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-tertiary)] select-none">
            /
          </kbd>
        )}
      </div>
    </div>
  )
}

/* ── HighlightText ─────────────────────────────────────────────── */
interface HighlightTextProps {
  text:        string
  indices:     [number, number][]
  accentColor?: "emerald" | "red"
}

export function HighlightText({ text, indices, accentColor = "emerald" }: HighlightTextProps) {
  if (!indices.length) return <>{text}</>

  const sorted = [...indices].sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = []
  for (const [s, e] of sorted) {
    const last = merged[merged.length - 1]
    if (last && s <= last[1]) last[1] = Math.max(last[1], e)
    else merged.push([s, e])
  }

  /* Highlight uses CSS vars for automatic dark/light support */
  const bgVar   = accentColor === "emerald" ? "var(--positive-subtle)" : "var(--negative-subtle)"
  const textVar = accentColor === "emerald" ? "var(--positive)"        : "var(--negative)"

  const parts: React.ReactNode[] = []
  let cursor = 0
  for (const [start, end] of merged) {
    if (start > cursor) parts.push(text.slice(cursor, start))
    parts.push(
      <mark key={start} className="not-italic rounded-[3px] px-0.5"
        style={{ backgroundColor: bgVar, color: textVar }}>
        {text.slice(start, end)}
      </mark>
    )
    cursor = end
  }
  if (cursor < text.length) parts.push(text.slice(cursor))
  return <>{parts}</>
}
