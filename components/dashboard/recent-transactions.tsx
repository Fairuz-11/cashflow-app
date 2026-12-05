"use client"

import { TransactionData } from "@/types/transaction"

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(n)
}
function fmtDate(d: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "short",
  }).format(new Date(d))
}

export function RecentTransactions({ transactions }: { transactions: TransactionData[] }) {
  if (!transactions.length) {
    return (
      <div className="glass-card rounded-[20px] px-5 py-10 text-center">
        <p className="text-sm text-[var(--text-tertiary)]">Belum ada transaksi</p>
      </div>
    )
  }

  return (
    <div className="glass-card glass-shimmer overflow-hidden rounded-[20px]">
      <div className="px-5 py-3.5 border-b border-[var(--border-subtle)]">
        <h2 className="text-sm font-semibold text-[var(--text-primary)]">Transaksi Terbaru</h2>
        <p className="text-xs text-[var(--text-tertiary)] mt-0.5">10 transaksi terakhir</p>
      </div>
      <div className="divide-y divide-[var(--border-subtle)]">
        {transactions.slice(0, 10).map(t => {
          const isIncome = t.type === "income"
          return (
            <div key={t.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-[var(--glass-bg-subtle)] transition-colors">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
                style={{ background: isIncome ? "var(--positive-subtle)" : "var(--negative-subtle)" }}>
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                  style={{ color: isIncome ? "var(--positive)" : "var(--negative)" }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                    d={isIncome ? "M5 10l7-7m0 0l7 7m-7-7v18" : "M19 14l-7 7m0 0l-7-7m7 7V3"} />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">{t.description}</p>
                <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">{fmtDate(t.transactionDate)}</p>
              </div>
              <p className="text-sm font-bold font-balance shrink-0"
                style={{ color: isIncome ? "var(--positive)" : "var(--negative)" }}>
                {isIncome ? "+" : "−"}{fmt(t.amount)}
              </p>
            </div>
          )
        })}
      </div>
    </div>
  )
}
