"use client"

import { useRef, useEffect, useCallback } from "react"

interface TransactionSearchBarProps {
  value: string
  onChange: (v: string) => void
  onClear: () => void
  isSearching?: boolean   // debounce sedang berjalan
  totalMatches?: number   // jumlah hasil setelah debounce selesai
  hasQuery?: boolean      // debounced query tidak kosong
  placeholder?: string
  accentColor?: "emerald" | "red"  // sesuaikan dengan halaman
}

export function TransactionSearchBar({
  value,
  onChange,
  onClear,
  isSearching = false,
  totalMatches,
  hasQuery = false,
  placeholder = "Cari transaksi...",
  accentColor = "emerald",
}: TransactionSearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  // Keyboard shortcut: "/" untuk fokus, Escape untuk clear
  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    // Jangan intercept kalau sedang di dalam input lain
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

  const focusRing = accentColor === "emerald"
    ? "focus:border-emerald-400 focus:ring-emerald-100"
    : "focus:border-red-400 focus:ring-red-100"

  const countColor = accentColor === "emerald" ? "text-emerald-600" : "text-red-600"

  return (
    <div className="relative flex-1">
      {/* Search icon / spinner */}
      <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
        {isSearching ? (
          <div className="h-3.5 w-3.5 rounded-full border-2 border-slate-300 border-t-slate-600 animate-spin" />
        ) : (
          <svg className="h-3.5 w-3.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
        className={`h-9 w-full rounded-xl border border-slate-200 bg-white pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 transition-colors ${focusRing} ${
          value ? "pr-24" : "pr-16"
        }`}
      />

      {/* Right side: result count + clear + shortcut hint */}
      <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1.5">
        {/* Result count — tampil setelah debounce selesai */}
        {hasQuery && !isSearching && totalMatches !== undefined && (
          <span className={`text-[11px] font-semibold tabular-nums ${countColor}`}>
            {totalMatches}
          </span>
        )}

        {/* Clear button */}
        {value && (
          <button
            onClick={onClear}
            className="flex h-5 w-5 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            aria-label="Hapus pencarian"
          >
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}

        {/* Shortcut hint — hanya desktop, hanya saat input kosong */}
        {!value && (
          <kbd className="hidden sm:flex items-center rounded-md border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[10px] font-medium text-slate-400 select-none">
            /
          </kbd>
        )}
      </div>
    </div>
  )
}

/**
 * Highlight teks yang cocok dengan query di dalam string.
 * Menerima array [start, end] dari hook dan render <mark> element.
 */
interface HighlightTextProps {
  text: string
  indices: [number, number][]
  accentColor?: "emerald" | "red"
}

export function HighlightText({ text, indices, accentColor = "emerald" }: HighlightTextProps) {
  if (indices.length === 0) return <>{text}</>

  // Merge overlapping ranges, sort by start
  const sorted = [...indices].sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = []
  for (const [s, e] of sorted) {
    const last = merged[merged.length - 1]
    if (last && s <= last[1]) {
      last[1] = Math.max(last[1], e)
    } else {
      merged.push([s, e])
    }
  }

  const markClass = accentColor === "emerald"
    ? "bg-emerald-100 text-emerald-800 rounded-sm"
    : "bg-red-100 text-red-800 rounded-sm"

  const parts: React.ReactNode[] = []
  let cursor = 0

  for (const [start, end] of merged) {
    if (start > cursor) parts.push(text.slice(cursor, start))
    parts.push(
      <mark key={start} className={`${markClass} not-italic px-0.5`}>
        {text.slice(start, end)}
      </mark>
    )
    cursor = end
  }

  if (cursor < text.length) parts.push(text.slice(cursor))

  return <>{parts}</>
}
