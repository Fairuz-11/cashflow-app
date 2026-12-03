"use client"

import { cn } from "@/lib/cn"

interface AIInsightsProps {
  profit:       number
  expenseWeek:  number
  expenseMonth: number
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(Math.abs(n))
}

export function AIInsights({ profit, expenseWeek, expenseMonth }: AIInsightsProps) {
  const isProfit        = profit >= 0
  const weeklyAvg       = expenseMonth > 0 ? expenseMonth / 4 : 0
  const weekVsAvg       = weeklyAvg > 0 ? ((expenseWeek - weeklyAvg) / weeklyAvg) * 100 : 0
  const weekBelowAvg    = weekVsAvg < 0
  const savingPotential = expenseMonth * 0.15

  const insights: Array<{
    icon:    string
    text:    React.ReactNode
    variant: "positive" | "negative" | "neutral"
  }> = [
    {
      icon: isProfit
        ? "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
        : "M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z",
      text: isProfit
        ? <>Surplus <span className="font-semibold text-[var(--positive)]">{fmt(profit)}</span> — cashflow positif.</>
        : <>Defisit <span className="font-semibold text-[var(--negative)]">{fmt(profit)}</span> — pengeluaran melebihi pemasukan.</>,
      variant: isProfit ? "positive" : "negative",
    },
    {
      icon: weekBelowAvg
        ? "M13 10V3L4 14h7v7l9-11h-7"
        : "M12 9v2m0 4h.01M12 3a9 9 0 110 18A9 9 0 0112 3z",
      text: weekBelowAvg
        ? <>Minggu ini lebih hemat <span className="font-semibold text-[var(--positive)]">{Math.abs(weekVsAvg).toFixed(0)}%</span> dari rata-rata mingguan.</>
        : <>Pengeluaran minggu ini <span className="font-semibold text-[var(--negative)]">{weekVsAvg.toFixed(0)}%</span> di atas rata-rata mingguan.</>,
      variant: weekBelowAvg ? "positive" : "negative",
    },
    {
      icon: "M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
      text: <>Kurangi pengeluaran 15% dan hemat <span className="font-semibold text-[var(--accent)]">{fmt(savingPotential)}</span> per bulan.</>,
      variant: "neutral",
    },
  ]

  return (
    <section className="glass-card glass-shimmer overflow-hidden rounded-[24px] h-full">
      <div className="px-5 pt-5 pb-4 sm:px-6 border-b border-[var(--border-subtle)]">
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-[var(--text-primary)]">Ringkasan</p>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide"
            style={{ background: "var(--accent-subtle)", color: "var(--accent)" }}
          >
            Live
          </span>
        </div>
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {insights.map((ins, i) => (
          <div key={i} className="flex items-start gap-3 px-5 py-4 sm:px-6">
            <div
              className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[10px]"
              style={{
                background:
                  ins.variant === "positive" ? "var(--positive-subtle)"
                  : ins.variant === "negative" ? "var(--negative-subtle)"
                  : "var(--accent-subtle)",
              }}
            >
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                style={{
                  color:
                    ins.variant === "positive" ? "var(--positive)"
                    : ins.variant === "negative" ? "var(--negative)"
                    : "var(--accent)",
                }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={ins.icon} />
              </svg>
            </div>
            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{ins.text}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
