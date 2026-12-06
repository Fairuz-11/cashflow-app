"use client"

import { ReactNode, useEffect, useRef } from "react"
import { cn } from "@/lib/cn"

interface GlassModalProps {
  isOpen:       boolean
  onClose:      () => void
  title?:       string
  children:     ReactNode
  footer?:      ReactNode
  size?:        "sm" | "md" | "lg"
  bottomSheet?: boolean
}

export function GlassModal({
  isOpen,
  onClose,
  title,
  children,
  footer,
  size = "md",
  bottomSheet = false,
}: GlassModalProps) {
  const contentRef = useRef<HTMLDivElement>(null)

  /* Lock body scroll */
  useEffect(() => {
    if (!isOpen) return
    document.body.style.overflow = "hidden"
    return () => { document.body.style.overflow = "" }
  }, [isOpen])

  /* Escape key */
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose() }
    document.addEventListener("keydown", handleKey)
    return () => document.removeEventListener("keydown", handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const sizeClass = { sm: "sm:max-w-sm", md: "sm:max-w-md", lg: "sm:max-w-lg" }[size]

  return (
    <div className="fixed inset-0 z-[200] flex" style={{ isolation: "isolate" }}>
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/*
        Panel layout:
        - Mobile: bottom sheet, max 92dvh, flex column
        - Desktop: centered dialog, max 90vh, flex column

        Penting: gunakan grid rows agar header + footer shrink-0 dan
        hanya content yang scroll — ini mencegah footer menutupi konten.
      */}
      <div
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={cn(
          /* Positioning */
          "relative w-full",
          /* Flex column — header shrink, content flex-1 scroll, footer shrink */
          "flex flex-col",
          /* Glass styling */
          "glass-card glass-shimmer glass-noise",
          /* Mobile: bottom sheet */
          "mt-auto rounded-t-[28px] rounded-b-none animate-bottom-sheet",
          /*
           * Max height:
           * Mobile — 92dvh (dynamic viewport, respects keyboard + notch)
           * Desktop — 90vh via sm: override
           */
          "max-h-[92dvh]",
          /* Desktop: centered dialog */
          "sm:m-auto sm:rounded-[28px] sm:max-h-[90vh] sm:animate-scale-in",
          sizeClass
        )}
      >
        {/* Drag handle — mobile only */}
        <div className={cn("flex justify-center pt-3 pb-1 shrink-0", !bottomSheet && "sm:hidden")}>
          <div className="w-10 h-1 rounded-full bg-[var(--border-strong)]" />
        </div>

        {/* Header — always visible, never scrolls */}
        {title && (
          <div className="shrink-0 flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
            <h2 className="text-base font-bold text-[var(--text-primary)]">{title}</h2>
            <button
              onClick={onClose}
              aria-label="Tutup"
              className="flex h-8 w-8 items-center justify-center rounded-[10px] text-[var(--text-tertiary)] hover:bg-[var(--glass-bg-strong)] hover:text-[var(--text-primary)] transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/*
          Content — flex-1 agar mengambil sisa ruang antara header dan footer.
          overflow-y-auto agar bisa scroll.
          overscroll-contain mencegah scroll "bocor" ke halaman di belakangnya.

          PENTING: overflow TIDAK boleh hidden di sini — wallet dropdown butuh
          keluar dari batas container ini. Karena dropdown pakai portal (fixed),
          overflow-y-auto sudah cukup dan tidak akan memotong dropdown.
        */}
        <div className="flex-1 overflow-y-auto overscroll-contain min-h-0">
          <div className="px-5 py-4">
            {children}
          </div>
        </div>

        {/* Footer — always visible, never scrolls, respects safe area */}
        {footer && (
          <div
            className="shrink-0 border-t border-[var(--border-subtle)] px-5 py-4"
            style={{ paddingBottom: "max(1rem, env(safe-area-inset-bottom))" }}
          >
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
