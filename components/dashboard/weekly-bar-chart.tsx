"use client"

import { useMemo, useState } from "react"
import { FilterChips } from "@/components/ui/filter-chips"

interface WeeklyData {
  label:   string
  income:  number
  expense: number
}

interface WeeklyBarChartProps {
  data: WeeklyData[]
}

type TimeRange = "1week" | "1month" | "3months"

const FILTERS: { value: TimeRange; label: string }[] = [
  { value: "1week",   label: "1M" },
  { value: "1month",  label: "1B" },
  { value: "3months", label: "3B" },
]

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR",
    minimumFractionDigits: 0, maximumFractionDigits: 0,
  }).format(n)
}

export function WeeklyBarChart({ data }: WeeklyBarChartProps) {
  const [timeRange, setTimeRange] = useState<TimeRange>("1month")

  const filtered = useMemo(() => {
    const count = timeRange === "1week" ? 1 : timeRange === "1month" ? 4 : 12
    return data.slice(-count)
  }, [data, timeRange])

  const maxVal = Math.max(...filtered.flatMap(d => [d.income, d.expense]), 1)

  return (
    <section className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
      <div className="flex flex-col gap-4 px-5 pt-5 pb-4 sm:flex-row sm:items-start sm:justify-between sm:px-6">
        <div>
          <p className="text-xs font-medium text-[var(--text-tertiary)]">Perbandingan mingguan</p>
          <h3 className="mt-0.5 text-sm font-semibold text-[var(--text-primary)]">Income vs. Spending</h3>
        </div>
        <FilterChips chips={FILTERS} value={timeRange} onChange={setTimeRange} />
      </div>

      <div className="flex items-end gap-1.5 overflow-x-auto px-5 pb-5 sm:px-6"
        style={{ minHeight: "120px" }}>
        {filtered.length > 0 ? (
          filtered.map((d, i) => (
            <div key={i} className="flex flex-col items-center gap-1 shrink-0 flex-1 min-w-[40px]">
              <div className="flex items-end gap-0.5 w-full h-24">
                {/* Income bar */}
                <div className="flex-1 rounded-t-[6px] transition-all duration-500"
                  style={{
                    height: `${(d.income / maxVal) * 96}px`,
                    minHeight: d.income > 0 ? "4px" : "0",
                    backgroundColor: "var(--positive)",
                    opacity: 0.8,
                  }}
                  title={`Pemasukan: ${fmt(d.income)}`}
                />
                {/* Expense bar */}
                <div className="flex-1 rounded-t-[6px] transition-all duration-500"
                  style={{
                    height: `${(d.expense / maxVal) * 96}px`,
                    minHeight: d.expense > 0 ? "4px" : "0",
                    backgroundColor: "var(--negative)",
                    opacity: 0.75,
                  }}
                  title={`Pengeluaran: ${fmt(d.expense)}`}
                />
              </div>
              <p className="text-[10px] text-[var(--text-tertiary)] text-center truncate w-full">{d.label}</p>
            </div>
          ))
        ) : (
          <div className="flex flex-1 h-24 items-center justify-center rounded-[18px]"
            style={{ background: "var(--glass-bg-subtle)" }}>
            <p className="text-xs text-[var(--text-tertiary)]">Belum ada data untuk periode ini</p>
          </div>
        )}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-4 border-t border-[var(--border-subtle)] px-5 py-3 sm:px-6">
        <span className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
          <span className="h-2 w-2 rounded-full" style={{ background: "var(--positive)" }} />
          Pemasukan
        </span>
        <span className="flex items-center gap-1.5 text-xs text-[var(--text-tertiary)]">
          <span className="h-2 w-2 rounded-full" style={{ background: "var(--negative)" }} />
          Pengeluaran
        </span>
      </div>
    </section>
  )
}
