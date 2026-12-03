interface StatsCardsProps {
  expenseThisWeek: number
  expenseToday:    number
  incomeThisWeek:  number
}

function fmt(n: number) {
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return "Rp\u00a0" + (abs / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (abs >= 1_000)     return "Rp\u00a0" + (abs / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}

export function StatsCards({ expenseThisWeek, expenseToday, incomeThisWeek }: StatsCardsProps) {
  const items = [
    { label: "Keluar minggu ini", period: "Senin — Minggu",    value: fmt(expenseThisWeek), positive: false },
    { label: "Keluar hari ini",   period: "Transaksi hari ini", value: fmt(expenseToday),    positive: false },
    { label: "Masuk minggu ini",  period: "Senin — Minggu",    value: fmt(incomeThisWeek),  positive: true  },
  ]

  return (
    <div className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
      <div className="grid grid-cols-1 divide-y divide-[var(--border-subtle)] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {items.map(it => (
          <div key={it.label} className="px-5 py-5 sm:px-6">
            <p className="text-xs font-medium text-[var(--text-tertiary)]">{it.label}</p>
            <p className={`mt-2 text-xl font-bold tracking-tight font-balance ${
              it.positive ? "text-[var(--positive)]" : "text-[var(--text-primary)]"
            }`}>
              {it.value}
            </p>
            <p className="mt-1 text-[11px] text-[var(--text-tertiary)]">{it.period}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
