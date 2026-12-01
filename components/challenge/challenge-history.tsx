"use client"

import type { ChallengeWithStats } from "@/types/challenge"

interface ChallengeHistoryProps {
  challenges: ChallengeWithStats[]
}

function fmt(n: number) {
  if (n >= 1_000_000) return "Rp\u00a0" + (n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (n >= 1_000)     return "Rp\u00a0" + (n / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}

function fmtDate(d: Date) {
  return new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

const STATUS_CONFIG = {
  completed: {
    label: "Selesai",
    dot:   "bg-emerald-500",
    text:  "text-emerald-700",
    bg:    "bg-emerald-50",
  },
  cancelled: {
    label: "Dibatalkan",
    dot:   "bg-slate-400",
    text:  "text-slate-600",
    bg:    "bg-slate-50",
  },
}

export function ChallengeHistory({ challenges }: ChallengeHistoryProps) {
  if (challenges.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-12 text-center"
        style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}>
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-50">
          <svg className="h-6 w-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <p className="text-sm font-medium text-slate-500">Belum ada riwayat tantangan</p>
        <p className="mt-1 text-xs text-slate-400">Tantangan yang selesai atau dibatalkan akan muncul di sini</p>
      </div>
    )
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
      style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}>

      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Riwayat Tantangan</p>
        <span className="text-[11px] text-slate-400">{challenges.length} tantangan</span>
      </div>

      <div className="divide-y divide-slate-100">
        {challenges.map(c => {
          const cfg = STATUS_CONFIG[c.status as keyof typeof STATUS_CONFIG] ?? STATUS_CONFIG.cancelled
          const successRate = c.totalDaysElapsed > 0
            ? Math.round((c.successDays / c.totalDaysElapsed) * 100)
            : 0

          return (
            <div key={c.id} className="px-5 py-4 sm:px-6">
              {/* Top row */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${cfg.bg} ${cfg.text}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
                      {cfg.label}
                    </span>
                    <span className="text-[10px] text-slate-400">{c.durationDays} hari</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-800 truncate">{c.name}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {fmtDate(c.startDate)} – {fmtDate(c.endDate)}
                  </p>
                </div>
                {/* Saving estimate */}
                <div className="text-right shrink-0">
                  <p className="text-[10px] text-slate-400">Hemat estimasi</p>
                  <p className="text-sm font-bold text-emerald-600">{fmt(c.estimatedSaving)}</p>
                </div>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Berhasil", value: c.successDays, color: "text-emerald-600" },
                  { label: "Gagal",    value: c.failDays,    color: "text-red-500"     },
                  { label: "Streak",   value: c.bestStreak,  color: "text-slate-900"   },
                  { label: "Rate",     value: `${successRate}%`, color: "text-slate-900" },
                ].map(stat => (
                  <div key={stat.label} className="rounded-xl bg-slate-50 px-2 py-2 text-center">
                    <p className={`text-sm font-bold ${stat.color}`}>{stat.value}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{stat.label}</p>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
