"use client"

import { cn } from "@/lib/cn"
import type { BalanceAdjustmentData } from "@/types/wallet"

interface AdjustmentHistoryProps {
  adjustments: BalanceAdjustmentData[]
  isLoading?:  boolean
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(n)
}

function fmtDate(d: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "short", year: "numeric",
  }).format(new Date(d))
}

export function AdjustmentHistory({ adjustments, isLoading }: AdjustmentHistoryProps) {
  if (isLoading) {
    return (
      <div className="divide-y divide-[var(--border-subtle)]">
        {[1, 2, 3].map(i => (
          <div key={i} className="px-5 py-4 animate-pulse space-y-2">
            <div className="flex justify-between">
              <div className="h-3 w-24 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
              <div className="h-3 w-16 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
            </div>
            <div className="h-2.5 w-40 rounded-full" style={{ background: "var(--glass-bg-subtle)" }} />
          </div>
        ))}
      </div>
    )
  }

  if (!adjustments.length) {
    return (
      <div className="flex flex-col items-center justify-center px-5 py-14 gap-2 text-center">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-[18px] mb-1"
          style={{ background: "var(--glass-bg-strong)" }}
        >
          <svg className="h-6 w-6 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
        </div>
        <p className="text-sm font-medium text-[var(--text-secondary)]">Belum ada penyesuaian</p>
        <p className="text-xs text-[var(--text-tertiary)]">Riwayat penyesuaian saldo akan muncul di sini</p>
      </div>
    )
  }

  return (
    <div className="divide-y divide-[var(--border-subtle)]">
      {adjustments.map(a => {
        const isPositive = Number(a.amount) > 0
        const color      = isPositive ? "var(--positive)" : "var(--negative)"
        const subtleBg   = isPositive ? "var(--positive-subtle)" : "var(--negative-subtle)"

        return (
          <div key={a.id} className="px-5 py-4 sm:px-6">
            {/* Top row */}
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2">
                <span
                  className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                  style={{ background: subtleBg, color }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
                  {isPositive ? "Saldo naik" : "Saldo turun"}
                </span>
                <span className="text-[10px] text-[var(--text-tertiary)]">{fmtDate(a.adjustmentDate)}</span>
              </div>
              <p className={cn("text-sm font-bold shrink-0 font-balance")} style={{ color }}>
                {isPositive ? "+" : ""}{fmt(Number(a.amount))}
              </p>
            </div>

            {/* Before → After */}
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs tabular-nums text-[var(--text-tertiary)]">
                {fmt(Number(a.balanceBefore))}
              </span>
              <svg className="h-3 w-3 shrink-0 text-[var(--border-strong)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                {fmt(Number(a.balanceAfter))}
              </span>
            </div>

            {/* Alasan */}
            <p className="text-xs text-[var(--text-tertiary)] leading-relaxed line-clamp-2">{a.reason}</p>
          </div>
        )
      })}
    </div>
  )
}
