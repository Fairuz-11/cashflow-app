"use client"

interface CashflowTrendChartProps {
  income:  number
  expense: number
  profit:  number
}

function fmt(n: number) {
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return (n < 0 ? "−\u00a0" : "") + "Rp\u00a0" + (abs / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (abs >= 1_000)     return (n < 0 ? "−\u00a0" : "") + "Rp\u00a0" + (abs / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n)
}

export function CashflowTrendChart({ income, expense, profit }: CashflowTrendChartProps) {
  const total         = income + expense
  const incomeRatio   = total > 0 ? Math.round((income / total) * 100) : 50
  const expenseRatio  = 100 - incomeRatio
  const isProfit      = profit >= 0

  const items = [
    { label: "Pemasukan",   value: income,  valueClass: "text-[var(--positive)]",  dot: "bg-[var(--positive)]" },
    { label: "Pengeluaran", value: expense, valueClass: "text-[var(--text-primary)]", dot: "bg-[var(--negative)]" },
    { label: "Selisih",     value: profit,  valueClass: isProfit ? "text-[var(--positive)]" : "text-[var(--negative)]", dot: isProfit ? "bg-[var(--positive)]" : "bg-[var(--negative)]" },
  ]

  return (
    <section aria-label="Ringkasan cashflow" className="glass-card-content glass-shimmer overflow-hidden rounded-[24px]">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4 sm:px-6 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2.5">
          <div className="h-5 w-[3px] rounded-full bg-[var(--accent)]"
            style={{ boxShadow: "0 0 8px rgba(59,130,246,0.5)" }} />
          <p className="text-sm font-semibold text-[var(--text-primary)]">Ringkasan Cashflow</p>
        </div>
        <span className="text-[11px] font-medium text-[var(--text-tertiary)]">Semua waktu</span>
      </div>

      {/* Mobile layout */}
      <div className="sm:hidden px-5 py-5 space-y-4">
        <div className="space-y-3.5">
          {[
            { label: "Total Pemasukan",   value: income,  cls: "text-[var(--positive)]",  dot: "bg-[var(--positive)]" },
            { label: "Total Pengeluaran", value: expense, cls: "text-[var(--text-primary)]", dot: "bg-[var(--negative)]" },
          ].map(it => (
            <div key={it.label} className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className={`h-2 w-2 rounded-full shrink-0 ${it.dot}`} />
                <p className="text-sm text-[var(--text-secondary)]">{it.label}</p>
              </div>
              <p className={`text-sm font-bold ${it.cls}`}>{fmt(it.value)}</p>
            </div>
          ))}
        </div>

        {/* Progress bar */}
        {total > 0 && (
          <div className="space-y-1.5">
            <div className="flex overflow-hidden rounded-full h-2 bg-[var(--glass-bg-strong)]">
              <div className="h-full rounded-l-full bg-[var(--positive)] transition-all duration-700" style={{ width: `${incomeRatio}%` }} />
              <div className="h-full rounded-r-full bg-[var(--negative)] transition-all duration-700" style={{ width: `${expenseRatio}%` }} />
            </div>
            <div className="flex justify-between">
              <p className="text-[10px] text-[var(--text-tertiary)]">{incomeRatio}% masuk</p>
              <p className="text-[10px] text-[var(--text-tertiary)]">{expenseRatio}% keluar</p>
            </div>
          </div>
        )}

        {/* Profit row */}
        <div
          className="flex items-center justify-between rounded-[14px] px-4 py-3"
          style={{ background: isProfit ? "var(--positive-subtle)" : "var(--negative-subtle)" }}
        >
          <p className="text-sm font-medium text-[var(--text-secondary)]">Selisih Bersih</p>
          <p className={`text-base font-bold ${isProfit ? "text-[var(--positive)]" : "text-[var(--negative)]"}`}>
            {fmt(profit)}
          </p>
        </div>
      </div>

      {/* Desktop layout */}
      <div className="hidden sm:block">
        <div className="grid grid-cols-3 divide-x divide-[var(--border-subtle)]">
          {items.map(it => (
            <div key={it.label} className="px-6 py-6">
              <div className="flex items-center gap-2 mb-3">
                <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${it.dot}`} />
                <p className="text-xs font-medium text-[var(--text-tertiary)]">{it.label}</p>
              </div>
              <p className={`text-[1.55rem] font-bold tracking-tight leading-none ${it.valueClass}`}>
                {fmt(it.value)}
              </p>
            </div>
          ))}
        </div>

        {/* Progress bar desktop */}
        {total > 0 && (
          <div className="border-t border-[var(--border-subtle)] px-6 py-4">
            <div className="flex overflow-hidden rounded-full h-1.5 bg-[var(--glass-bg-strong)]">
              <div className="h-full rounded-l-full bg-[var(--positive)] transition-all duration-700" style={{ width: `${incomeRatio}%` }} />
              <div className="h-full rounded-r-full bg-[var(--negative)] transition-all duration-700" style={{ width: `${expenseRatio}%` }} />
            </div>
            <div className="mt-2 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-[var(--text-tertiary)]">{incomeRatio}% pemasukan</span>
                <span className="text-[10px] text-[var(--border-strong)]">·</span>
                <span className="text-[10px] text-[var(--text-tertiary)]">{expenseRatio}% pengeluaran</span>
              </div>
              <span className={`text-[10px] font-semibold ${isProfit ? "text-[var(--positive)]" : "text-[var(--negative)]"}`}>
                {isProfit ? "Surplus" : "Defisit"}
              </span>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
