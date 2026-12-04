"use client"

import { cn } from "@/lib/cn"

interface PaginationProps {
  currentPage:  number
  totalPages:   number
  onPageChange: (page: number) => void
}

export function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  const pages = Array.from({ length: totalPages }, (_, i) => i + 1)

  let visible = pages
  if (totalPages > 5) {
    if (currentPage <= 3) {
      visible = [...pages.slice(0, 4), -1, totalPages]
    } else if (currentPage >= totalPages - 2) {
      visible = [1, -1, ...pages.slice(totalPages - 4)]
    } else {
      visible = [1, -1, currentPage - 1, currentPage, currentPage + 1, -1, totalPages]
    }
  }

  const btnBase = cn(
    "flex h-8 min-w-[32px] items-center justify-center rounded-[8px] px-2.5",
    "text-xs font-semibold transition-all duration-150 press-effect"
  )

  return (
    <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4 mt-4">
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={cn(btnBase, "text-[var(--text-secondary)] disabled:opacity-30",
          "border border-[var(--border)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
          "bg-[var(--glass-bg)] hover:bg-[var(--glass-bg-strong)]")}
      >
        ← Sebelumnya
      </button>

      <div className="flex items-center gap-1">
        {visible.map((page, idx) =>
          page === -1 ? (
            <span key={`ellipsis-${idx}`} className="px-1.5 text-[var(--text-tertiary)] text-xs">…</span>
          ) : (
            <button
              key={page}
              onClick={() => onPageChange(page)}
              className={cn(btnBase,
                currentPage === page
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--text-secondary)] hover:bg-[var(--glass-bg-strong)] hover:text-[var(--text-primary)]"
              )}
            >
              {page}
            </button>
          )
        )}
      </div>

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={cn(btnBase, "text-[var(--text-secondary)] disabled:opacity-30",
          "border border-[var(--border)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]",
          "bg-[var(--glass-bg)] hover:bg-[var(--glass-bg-strong)]")}
      >
        Berikutnya →
      </button>
    </div>
  )
}
