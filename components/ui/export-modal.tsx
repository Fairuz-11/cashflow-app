"use client"

import { useState } from "react"
import { DarkModalHeader } from "@/components/wallet/modal-header"
import { GlassButton } from "@/components/ui/glass-button"
import { cn } from "@/lib/cn"
import type { TransactionData } from "@/types/transaction"

type RangeOption = "all" | "this_month" | "last_month" | "last_3_months"

interface ExportModalProps {
  transactions: TransactionData[]
  type:         "income" | "expense"
  onClose:      () => void
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(n)
}

function getMonthLabel(offset: number) {
  const d = new Date()
  d.setMonth(d.getMonth() + offset)
  return d.toLocaleDateString("id-ID", { month: "long", year: "numeric" })
}

function getLast3Label() {
  const end   = new Date()
  const start = new Date()
  start.setMonth(start.getMonth() - 3)
  return `${start.toLocaleDateString("id-ID", { month: "short" })} – ${end.toLocaleDateString("id-ID", { month: "short", year: "numeric" })}`
}

export function ExportModal({ transactions, type, onClose }: ExportModalProps) {
  const [range,       setRange]       = useState<RangeOption>("this_month")
  const [isExporting, setIsExporting] = useState(false)

  const rangeOptions: { value: RangeOption; label: string; desc: string }[] = [
    { value: "this_month",    label: "Bulan ini",        desc: getMonthLabel(0) },
    { value: "last_month",    label: "Bulan lalu",       desc: getMonthLabel(-1) },
    { value: "last_3_months", label: "3 bulan terakhir", desc: getLast3Label() },
    { value: "all",           label: "Semua data",       desc: `${transactions.length} transaksi` },
  ]

  function getFiltered(): TransactionData[] {
    const now = new Date()
    if (range === "all") return transactions
    if (range === "this_month") {
      const start = new Date(now.getFullYear(), now.getMonth(), 1)
      return transactions.filter(t => new Date(t.transactionDate) >= start)
    }
    if (range === "last_month") {
      const start = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const end   = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)
      return transactions.filter(t => { const d = new Date(t.transactionDate); return d >= start && d <= end })
    }
    const start = new Date()
    start.setMonth(start.getMonth() - 3)
    return transactions.filter(t => new Date(t.transactionDate) >= start)
  }

  const preview      = getFiltered()
  const previewTotal = preview.reduce((s, t) => s + t.amount, 0)
  const isIncome     = type === "income"

  function handleExport() {
    setIsExporting(true)
    setTimeout(() => {
      const data   = getFiltered()
      const header = "Tanggal,Keterangan,Nominal"
      const rows   = data.map(t => {
        const tanggal    = new Date(t.transactionDate).toLocaleDateString("id-ID")
        const keterangan = `"${t.description.replace(/"/g, '""')}"`
        return `${tanggal},${keterangan},${t.amount}`
      })
      const csv  = [header, ...rows].join("\n")
      const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8;" })
      const url  = URL.createObjectURL(blob)
      const a    = document.createElement("a")
      const lbl  = rangeOptions.find(o => o.value === range)?.desc ?? range
      a.href     = url
      a.download = `${isIncome ? "uang-masuk" : "uang-keluar"}-${lbl}.csv`
      a.click()
      URL.revokeObjectURL(url)
      setIsExporting(false)
      onClose()
    }, 400)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      <div
        className="relative w-full overflow-hidden rounded-t-[28px] sm:rounded-[28px] sm:max-w-md animate-bottom-sheet sm:animate-scale-in"
        style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", boxShadow: "var(--shadow-float-value)" }}
      >
        <DarkModalHeader
          eyebrow="Export Data"
          title={isIncome ? "Uang Masuk" : "Uang Keluar"}
          subtitle="Unduh data transaksi dalam format CSV"
          onClose={onClose}
        />

        <div className="px-5 py-5 space-y-5">

          {/* Range selector */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)] mb-3">
              Pilih rentang waktu
            </p>
            <div className="grid grid-cols-2 gap-2">
              {rangeOptions.map(opt => (
                <button
                  key={opt.value}
                  onClick={() => setRange(opt.value)}
                  className={cn(
                    "flex flex-col items-start rounded-[14px] border px-4 py-3 text-left transition-all press-effect",
                    range === opt.value
                      ? "border-[var(--accent)] bg-[var(--accent-subtle)]"
                      : "border-[var(--border)] bg-[var(--glass-bg)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-bg-strong)]"
                  )}
                >
                  <span className={cn(
                    "text-sm font-semibold",
                    range === opt.value ? "text-[var(--accent)]" : "text-[var(--text-primary)]"
                  )}>
                    {opt.label}
                  </span>
                  <span className={cn(
                    "text-[11px] mt-0.5",
                    range === opt.value ? "text-[var(--accent)]" : "text-[var(--text-tertiary)]"
                  )}>
                    {opt.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          <div
            className="rounded-[14px] px-4 py-3.5"
            style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-[var(--text-tertiary)]">Total yang diekspor</p>
                <p className={cn(
                  "mt-1 text-lg font-bold tracking-tight font-balance",
                  isIncome ? "text-[var(--positive)]" : "text-[var(--text-primary)]"
                )}>
                  {isIncome ? "+" : "−"}{fmt(previewTotal)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-[var(--text-tertiary)]">Jumlah transaksi</p>
                <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">{preview.length}</p>
              </div>
            </div>
            {!preview.length && (
              <p className="mt-2 border-t border-[var(--border-subtle)] pt-2 text-xs text-[var(--text-tertiary)]">
                Tidak ada transaksi pada periode ini.
              </p>
            )}
          </div>

          {/* Format info */}
          <div
            className="flex items-center gap-2.5 rounded-[12px] px-4 py-3"
            style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}
          >
            <svg className="h-4 w-4 text-[var(--text-tertiary)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <p className="text-xs text-[var(--text-tertiary)]">
              Disimpan sebagai <span className="font-semibold text-[var(--text-secondary)]">.csv</span> — bisa dibuka di Excel, Google Sheets, atau Numbers.
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="flex gap-2.5 border-t border-[var(--border-subtle)] px-5 py-4 safe-area-bottom">
          <GlassButton variant="glass" size="md" fullWidth onClick={onClose}>
            Batal
          </GlassButton>
          <GlassButton
            variant={isIncome ? "positive" : "primary"}
            size="md"
            fullWidth
            onClick={handleExport}
            disabled={!preview.length || isExporting}
            loading={isExporting}
            leftIcon={
              !isExporting ? (
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              ) : undefined
            }
          >
            {isExporting ? "Menyiapkan..." : "Download CSV"}
          </GlassButton>
        </div>
      </div>
    </div>
  )
}
