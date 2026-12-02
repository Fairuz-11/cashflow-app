"use client"

import type { WalletActivityType } from "@/types/wallet"

type FilterValue = WalletActivityType | "all"

interface ActivityFilterProps {
  value:    FilterValue
  onChange: (v: FilterValue) => void
}

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: "all",               label: "Semua"       },
  { value: "income",            label: "Pemasukan"   },
  { value: "expense",           label: "Pengeluaran" },
  { value: "transfer_in",       label: "Masuk"       },
  { value: "transfer_out",      label: "Keluar"      },
  { value: "external_transfer", label: "Kirim"       },
  { value: "adjustment",        label: "Penyesuaian" },
]

export function ActivityFilter({ value, onChange }: ActivityFilterProps) {
  return (
    <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
      {FILTERS.map(f => (
        <button
          key={f.value}
          onClick={() => onChange(f.value)}
          className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors shrink-0 ${
            value === f.value
              ? "bg-slate-900 text-white"
              : "border border-slate-200 bg-white text-slate-500 hover:bg-slate-50"
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>
  )
}
