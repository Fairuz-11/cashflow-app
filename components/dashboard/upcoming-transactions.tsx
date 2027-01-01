"use client"

import { useState } from "react"
import { TransactionData } from "@/types/transaction"
import { cn } from "@/lib/cn"

interface UpcomingTransactionsProps {
  transactions: TransactionData[]
}

const PER_PAGE = 5

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}

function fmtDate(d: Date) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d))
}

export function UpcomingTransactions({ transactions }: UpcomingTransactionsProps) {
  const [page, setPage] = useState(1)
  const totalPages = Math.ceil(transactions.length / PER_PAGE)
  const paginated  = transactions.slice((page - 1) * PER_PAGE, page * PER_PAGE)

  return (
    <section aria-label="Transaksi terbaru" className="glass-card-content glass-shimmer overflow-hidden rounded-[24px]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 sm:px-6 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5">
          <div className="h-5 w-[3px] rounded-full"
            style={{ background: "var(--positive)", boxShadow: "0 0 8px rgba(16,185,129,0.5)" }} />
          <p className="text-sm font-semibold text-[var(--text-primary)]">Transaksi Terbaru</p>
        </div>
        <span className="rounded-full px-2.5 py-1 text-[11px] font-semibold text-[var(--text-tertiary)]"
          style={{ background: "var(--glass-bg-strong)", border: "1px solid var(--border-subtle)" }}>
          {transactions.length} total
        </span>
      </div>

      {/* List */}
      <div className="divide-y divide-[var(--border-subtle)]">
        {paginated.length > 0 ? (
          paginated.map(tx => {
            const isIncome = tx.type === "income"
            return (
              <div key={tx.id}
                className="flex items-center gap-3 px-5 py-3.5 sm:px-6 hover:bg-[var(--glass-bg-strong)] transition-colors">
                {/* Avatar */}
                <div
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px]"
                  style={{ background: isIncome ? "var(--positive-subtle)" : "var(--negative-subtle)" }}
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                    style={{ color: isIncome ? "var(--positive)" : "var(--negative)" }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                      d={isIncome ? "M5 10l7-7m0 0l7 7m-7-7v18" : "M19 14l-7 7m0 0l-7-7m7 7V3"} />
                  </svg>
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-medium text-[var(--text-primary)]">{tx.description}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <p className="text-[11px] text-[var(--text-tertiary)]">{fmtDate(tx.transactionDate)}</p>
                    {tx.walletId && (
                      <>
                        <span className="text-[var(--border-strong)] text-[11px]">·</span>
                        <span className="h-1.5 w-1.5 rounded-full shrink-0"
                          style={{ background: "var(--accent)", opacity: 0.7 }}
                          aria-label="Terhubung wallet"
                        />
                      </>
                    )}
                  </div>
                </div>

                {/* Amount */}
                <p className={cn(
                  "shrink-0 text-sm font-bold font-balance",
                  isIncome ? "text-[var(--positive)]" : "text-[var(--negative)]"
                )}>
                  {isIncome ? "+" : "−"}{fmt(tx.amount)}
                </p>
              </div>
            )
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-12 gap-2">
            <div className="flex h-12 w-12 items-center justify-center rounded-[18px]"
              style={{ background: "var(--glass-bg-strong)" }}>
              <svg className="h-6 w-6 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            <p className="text-sm font-medium text-[var(--text-secondary)]">Belum ada transaksi</p>
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-5 py-3.5 sm:px-6">
          <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}
            className="text-xs font-medium text-[var(--text-secondary)] disabled:opacity-30 hover:text-[var(--text-primary)] transition-colors press-effect">
            ← Sebelumnya
          </button>
          <span className="text-xs text-[var(--text-tertiary)]">{page} / {totalPages}</span>
          <button onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}
            className="text-xs font-medium text-[var(--text-secondary)] disabled:opacity-30 hover:text-[var(--text-primary)] transition-colors press-effect">
            Berikutnya →
          </button>
        </div>
      )}
    </section>
  )
}
