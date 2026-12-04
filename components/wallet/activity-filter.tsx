/**
 * ActivityFilter — thin wrapper di atas FilterChips.
 * Dipertahankan untuk backward compat komponen lama yang masih import ini.
 */
"use client"

import { FilterChips } from "@/components/ui/filter-chips"
import type { WalletActivityType } from "@/types/wallet"

type FilterValue = WalletActivityType | "all"

const FILTERS: { value: FilterValue; label: string }[] = [
  { value: "all",               label: "Semua"       },
  { value: "income",            label: "Pemasukan"   },
  { value: "expense",           label: "Pengeluaran" },
  { value: "transfer_in",       label: "Masuk"       },
  { value: "transfer_out",      label: "Keluar"      },
  { value: "external_transfer", label: "Kirim"       },
  { value: "adjustment",        label: "Penyesuaian" },
]

interface ActivityFilterProps {
  value:    FilterValue
  onChange: (v: FilterValue) => void
}

export function ActivityFilter({ value, onChange }: ActivityFilterProps) {
  return <FilterChips chips={FILTERS} value={value} onChange={onChange} />
}
