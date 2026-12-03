"use client"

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
      <div className="divide-y divide-slate-100">
        {[1, 2, 3].map(i => (
          <div key={i} className="px-5 py-4 animate-pulse space-y-2">
            <div className="flex justify-between">
              <div className="h-3 w-24 rounded bg-slate-100" />
              <div className="h-3 w-16 rounded bg-slate-100" />
            </div>
            <div className="h-2.5 w-40 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    )
  }

  if (adjustments.length === 0) {
    return (
      <div className="px-5 py-12 text-center">
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-slate-50">
          <svg className="h-5 w-5 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-500">Belum ada penyesuaian</p>
        <p className="mt-1 text-xs text-slate-400">
          Riwayat penyesuaian saldo akan muncul di sini
        </p>
      </div>
    )
  }

  return (
    <div className="divide-y divide-slate-100">
      {adjustments.map(a => {
        const isPositive = Number(a.amount) > 0
        return (
          <div key={a.id} className="px-5 py-4 sm:px-6">
            {/* Top row */}
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                    isPositive
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-red-50 text-red-700"
                  }`}>
                    <span className={`h-1.5 w-1.5 rounded-full ${
                      isPositive ? "bg-emerald-500" : "bg-red-400"
                    }`} />
                    {isPositive ? "Saldo naik" : "Saldo turun"}
                  </span>
                  <span className="text-[10px] text-slate-400">{fmtDate(a.adjustmentDate)}</span>
                </div>
              </div>

              {/* Selisih */}
              <p className={`text-sm font-bold shrink-0 ${
                isPositive ? "text-emerald-600" : "text-red-600"
              }`}>
                {isPositive ? "+" : ""}{fmt(Number(a.amount))}
              </p>
            </div>

            {/* Before → After */}
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs text-slate-400 tabular-nums">{fmt(Number(a.balanceBefore))}</span>
              <svg className="h-3 w-3 text-slate-300 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-xs font-semibold text-slate-700 tabular-nums">{fmt(Number(a.balanceAfter))}</span>
            </div>

            {/* Alasan */}
            <p className="text-xs text-slate-500 leading-relaxed line-clamp-2">{a.reason}</p>
          </div>
        )
      })}
    </div>
  )
}
