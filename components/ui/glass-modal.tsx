"use client"

import { ReactNode, useEffect, useRef } from "react"
import { cn } from "@/lib/cn"

interface GlassModalProps {
  isOpen:     boolean
  onClose:    () => void
  title?:     string
  children:   ReactNode
  footer?:    ReactNode
  size?:      "sm" | "md" | "lg"
  /** Force bottom sheet on all screen sizes */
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

  /* Trap focus + Escape key */
  useEffect(() => {
    if (!isOpen) return
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    document.addEventListener("keydown", handleKey)
    return () => document.removeEventListener("keydown", handleKey)
  }, [isOpen, onClose])

  if (!isOpen) return null

  const sizeClass = {
    sm: "sm:max-w-sm",
    md: "sm:max-w-md",
    lg: "sm:max-w-lg",
  }[size]

  return (
    <div
      className="fixed inset-0 z-[200] flex"
      style={{ isolation: "isolate" }}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Panel */}
      <div
        className={cn(
          "relative w-full flex flex-col mt-auto",
          "glass-card glass-shimmer glass-noise",
          "max-h-[92dvh]",
          bottomSheet
            ? "rounded-t-[28px] rounded-b-none animate-bottom-sheet"
            : "sm:m-auto sm:rounded-[28px] sm:max-h-[90vh] rounded-t-[28px] rounded-b-none sm:animate-scale-in animate-bottom-sheet",
          sizeClass
        )}
        ref={contentRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        {/* Mobile drag handle */}
        <div className={cn("flex justify-center pt-3 pb-1 shrink-0", !bottomSheet && "sm:hidden")}>
          <div className="w-10 h-1 rounded-full bg-[var(--border-strong)]" />
        </div>

        {/* Header */}
        {title && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)] shrink-0">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              {title}
            </h2>
            <button
              onClick={onClose}
              aria-label="Tutup"
              className="flex h-8 w-8 items-center justify-center rounded-[10px] text-[var(--text-tertiary)] hover:bg-[var(--glass-bg-strong)] hover:text-[var(--text-primary)] transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )}

        {/* Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-4">
          {children}
        </div>

        {/* Footer */}
        {footer && (
          <div className="shrink-0 border-t border-[var(--border-subtle)] px-5 py-4 safe-area-bottom">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
