"use client"

import type { ChallengeWithStats } from "@/types/challenge"

function fmt(n: number) {
  if (n >= 1_000_000) return "Rp\u00a0" + (n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (n >= 1_000)     return "Rp\u00a0" + (n / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}
function fmtDate(d: Date) {
  return new Date(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })
}

export function ChallengeHistory({ challenges }: { challenges: ChallengeWithStats[] }) {
  if (!challenges.length) {
    return (
      <div className="glass-card rounded-[24px] px-5 py-14 text-center">
        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-[18px]"
          style={{ background: "var(--glass-bg-strong)" }}>
          <svg className="h-6 w-6 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <p className="text-sm font-medium text-[var(--text-secondary)]">Belum ada riwayat tantangan</p>
        <p className="mt-1 text-xs text-[var(--text-tertiary)]">Tantangan yang selesai atau dibatalkan akan muncul di sini</p>
      </div>
    )
  }

  return (
    <div className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Riwayat</p>
        <span className="text-[11px] text-[var(--text-tertiary)]">{challenges.length} tantangan</span>
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {challenges.map(c => {
          const isCompleted = c.status === "completed"
          const statusColor = isCompleted ? "var(--positive)" : "var(--text-tertiary)"
          const statusBg    = isCompleted ? "var(--positive-subtle)" : "var(--glass-bg-strong)"
          const successRate = c.totalDaysElapsed > 0
            ? Math.round((c.successDays / c.totalDaysElapsed) * 100) : 0

          return (
            <div key={c.id} className="px-5 py-4 sm:px-6">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
                      style={{ background: statusBg, color: statusColor }}>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: statusColor }} />
                      {isCompleted ? "Selesai" : "Dibatalkan"}
                    </span>
                    <span className="text-[10px] text-[var(--text-tertiary)]">{c.durationDays} hari</span>
                  </div>
                  <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{c.name}</p>
                  <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
                    {fmtDate(c.startDate)} – {fmtDate(c.endDate)}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] text-[var(--text-tertiary)]">Hemat estimasi</p>
                  <p className="text-sm font-bold text-[var(--positive)] font-balance">{fmt(c.estimatedSaving)}</p>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: "Berhasil", value: c.successDays,      color: "var(--positive)"       },
                  { label: "Gagal",    value: c.failDays,          color: "var(--negative)"       },
                  { label: "Streak",   value: c.bestStreak,        color: "var(--text-primary)"   },
                  { label: "Rate",     value: `${successRate}%`,   color: "var(--text-primary)"   },
                ].map(stat => (
                  <div key={stat.label} className="rounded-[12px] px-2 py-2 text-center"
                    style={{ background: "var(--glass-bg-subtle)" }}>
                    <p className="text-sm font-bold font-balance" style={{ color: stat.color }}>{stat.value}</p>
                    <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">{stat.label}</p>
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
