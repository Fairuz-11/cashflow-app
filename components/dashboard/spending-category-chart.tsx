"use client"

interface SpendingCategoryChartProps {
  totalIncome:  number
  totalExpense: number
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n)
}

export function SpendingCategoryChart({ totalIncome, totalExpense }: SpendingCategoryChartProps) {
  const total          = totalIncome + totalExpense
  const incomePercent  = total > 0 ? (totalIncome / total) * 100 : 50
  const expensePercent = total > 0 ? (totalExpense / total) * 100 : 50

  const bars = [
    { label: "Pemasukan", value: totalIncome,  pct: incomePercent,  color: "var(--positive)",  textClass: "text-[var(--positive)]" },
    { label: "Pengeluaran", value: totalExpense, pct: expensePercent, color: "var(--negative)", textClass: "text-[var(--negative)]" },
  ]

  return (
    <section className="glass-card glass-shimmer overflow-hidden rounded-[24px] h-full">
      <div className="px-5 pt-5 pb-2 sm:px-6">
        <p className="text-xs font-medium text-[var(--text-tertiary)]">Distribusi</p>
        <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">Pemasukan vs Pengeluaran</p>
      </div>

      <div className="flex flex-col items-center gap-6 px-5 pb-6 sm:flex-row sm:px-6">
        {/* Donut */}
        <div className="relative h-32 w-32 shrink-0">
          <div
            className="h-full w-full rounded-full"
            style={{
              background: `conic-gradient(var(--positive) 0% ${incomePercent}%, var(--negative) ${incomePercent}% 100%)`,
            }}
            role="img"
            aria-label={`Pemasukan ${incomePercent.toFixed(1)}% dan pengeluaran ${expensePercent.toFixed(1)}%`}
          />
          <div
            className="absolute inset-[10px] flex items-center justify-center rounded-full"
            style={{ background: "var(--bg-elevated)", border: "1px solid var(--border-subtle)" }}
          >
            <div className="text-center px-1">
              <p className="text-[9px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">Total</p>
              <p className="mt-0.5 text-sm font-bold text-[var(--text-primary)] break-long-content leading-tight">
                {fmt(total)}
              </p>
            </div>
          </div>
        </div>

        {/* Bars */}
        <div className="w-full flex-1 space-y-4">
          {bars.map(b => (
            <div key={b.label}>
              <div className="mb-1.5 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-secondary)]">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: b.color }} />
                  {b.label}
                </div>
                <span className="text-xs font-bold text-[var(--text-primary)]">{b.pct.toFixed(1)}%</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full" style={{ background: "var(--glass-bg-strong)" }}>
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{ width: `${b.pct}%`, backgroundColor: b.color }}
                />
              </div>
              <p className={`mt-1.5 text-sm font-semibold break-long-content ${b.textClass}`}>
                {fmt(b.value)}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
