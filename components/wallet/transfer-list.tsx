"use client"

import { WalletIcon } from "@/components/wallet/wallet-icon"
import type { WalletActivity } from "@/types/wallet"

interface TransferListProps {
  activities: WalletActivity[]
  isLoading?: boolean
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(Math.abs(n))
}

function fmtDate(d: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "short", year: "numeric",
  }).format(new Date(d))
}

function fmtGroup(d: Date): string {
  const date = new Date(d)
  const today = new Date()
  const yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  const same = (a: Date, b: Date) =>
    a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
  if (same(date, today)) return "Hari ini"
  if (same(date, yesterday)) return "Kemarin"
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long", year: "numeric" }).format(date)
}

const TYPE_CONFIG = {
  income: {
    dot:    "bg-emerald-500",
    sign:   "+",
    color:  "text-emerald-600",
    label:  "Pemasukan",
  },
  expense: {
    dot:    "bg-red-400",
    sign:   "−",
    color:  "text-red-600",
    label:  "Pengeluaran",
  },
  transfer_in: {
    dot:    "bg-blue-400",
    sign:   "+",
    color:  "text-blue-600",
    label:  "Transfer Masuk",
  },
  transfer_out: {
    dot:    "bg-slate-400",
    sign:   "−",
    color:  "text-slate-700",
    label:  "Transfer Keluar",
  },
  external_transfer: {
    dot:    "bg-orange-400",
    sign:   "−",
    color:  "text-orange-600",
    label:  "Transfer Eksternal",
  },
  adjustment: {
    dot:    "bg-purple-400",
    sign:   "",
    color:  "text-purple-600",
    label:  "Penyesuaian",
  },
} as const

export function TransferList({ activities, isLoading }: TransferListProps) {
  if (isLoading) {
    return (
      <div className="divide-y divide-slate-100">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex items-center gap-3 px-5 py-4 animate-pulse">
            <div className="h-8 w-8 rounded-full bg-slate-100 shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-28 rounded bg-slate-100" />
              <div className="h-2.5 w-16 rounded bg-slate-100" />
            </div>
            <div className="h-3 w-16 rounded bg-slate-100" />
          </div>
        ))}
      </div>
    )
  }

  if (activities.length === 0) {
    return (
      <div className="px-5 py-12 text-center">
        <p className="text-sm font-medium text-slate-500">Belum ada aktivitas</p>
        <p className="mt-1 text-xs text-slate-400">
          Transaksi dan transfer akan muncul di sini
        </p>
      </div>
    )
  }

  // Kelompokkan berdasarkan tanggal
  const grouped = new Map<string, WalletActivity[]>()
  for (const a of activities) {
    const key = new Date(a.date).toISOString().slice(0, 10)
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key)!.push(a)
  }

  return (
    <div>
      {Array.from(grouped.entries()).map(([, items], gi) => (
        <div key={gi}>
          {/* Date header */}
          <div className="flex items-center justify-between bg-slate-50 border-b border-slate-100 px-5 py-2">
            <p className="text-[11px] font-semibold text-slate-400">
              {fmtGroup(items[0].date)}
            </p>
            <p className="text-[11px] font-semibold text-slate-500">
              {fmt(items.reduce((s, a) => s + a.signed, 0))}
            </p>
          </div>

          {/* Items */}
          <div className="divide-y divide-slate-100">
            {items.map(a => {
              const cfg = TYPE_CONFIG[a.type as keyof typeof TYPE_CONFIG] ?? TYPE_CONFIG.income
              const isPositive = a.signed >= 0

              return (
                <div key={a.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50/70 transition-colors">
                  {/* Icon/dot */}
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-50 relative">
                    {a.relatedWallet ? (
                      <WalletIcon
                        icon={a.relatedWallet.icon ?? null}
                        color={a.relatedWallet.color ?? null}
                        size="sm"
                      />
                    ) : (
                      <span className={`h-2.5 w-2.5 rounded-full ${cfg.dot}`} />
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="truncate text-sm font-medium text-slate-800">
                      {a.description}
                    </p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <span className={`text-[10px] font-medium ${cfg.color}`}>
                        {cfg.label}
                      </span>
                      <span className="text-[10px] text-slate-300">·</span>
                      <span className="text-[10px] text-slate-400">
                        {fmtDate(a.date)}
                      </span>
                    </div>
                    {a.note && (
                      <p className="mt-0.5 text-[11px] text-slate-400 truncate">{a.note}</p>
                    )}
                  </div>

                  {/* Amount */}
                  <p className={`shrink-0 text-sm font-bold ${
                    a.type === "adjustment"
                      ? isPositive ? "text-emerald-600" : "text-red-600"
                      : cfg.color
                  }`}>
                    {cfg.sign}{fmt(a.amount)}
                  </p>
                </div>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
