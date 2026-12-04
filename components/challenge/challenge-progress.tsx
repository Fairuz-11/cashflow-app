"use client"

import type { ChallengeWithStats } from "@/types/challenge"

interface ChallengeProgressProps {
  challenge: ChallengeWithStats
}

function fmt(n: number) {
  if (n >= 1_000_000) return "Rp\u00a0" + (n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (n >= 1_000)     return "Rp\u00a0" + (n / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}

export function ChallengeProgress({ challenge }: ChallengeProgressProps) {
  const {
    name, durationDays, targetSaving, successDays, failDays,
    currentStreak, bestStreak, progressPercent, estimatedSaving,
    totalDaysElapsed, isExpired, status,
  } = challenge

  const savingPercent = targetSaving > 0
    ? Math.min(100, Math.round((estimatedSaving / targetSaving) * 100)) : 0

  const statusCfg: Record<string, { text: string; dotColor: string; textColor: string }> = {
    active:    { text: "Sedang berjalan", dotColor: "var(--positive)",  textColor: "var(--positive)"  },
    completed: { text: "Selesai",         dotColor: "var(--accent)",    textColor: "var(--accent)"    },
    cancelled: { text: "Dibatalkan",      dotColor: "var(--text-tertiary)", textColor: "var(--text-tertiary)" },
  }
  const badge = statusCfg[status] ?? statusCfg.active

  return (
    <div className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
      {/* Dark header */}
      <div className="relative overflow-hidden px-5 py-5 sm:px-6"
        style={{ background: "linear-gradient(135deg, #0a0a14 0%, #0d1a3a 100%)" }}>
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)" }} aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)" }} aria-hidden="true" />

        <div className="relative">
          <div className="flex items-center gap-1.5 mb-3">
            <span
              className={`h-1.5 w-1.5 rounded-full ${status === "active" ? "animate-pulse" : ""}`}
              style={{ backgroundColor: badge.dotColor }}
            />
            <p className="text-[11px] font-semibold uppercase tracking-widest"
              style={{ color: badge.textColor }}>{badge.text}</p>
          </div>
          <h2 className="text-lg font-bold text-white sm:text-xl">{name}</h2>
          <p className="mt-0.5 text-xs text-white/40">
            {durationDays} hari · dimulai {new Date(challenge.startDate).toLocaleDateString("id-ID", { day: "numeric", month: "long" })}
          </p>
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-[11px]">
              <span className="text-white/50">Progress tantangan</span>
              <span className="text-white/70 font-semibold">{totalDaysElapsed}/{durationDays} hari</span>
            </div>
            <div className="h-1.5 w-full rounded-full overflow-hidden" style={{ background: "rgba(255,255,255,0.1)" }}>
              <div className="h-full rounded-full bg-blue-400 transition-all duration-700"
                style={{ width: `${progressPercent}%` }} />
            </div>
            <p className="text-right text-[10px] text-white/30">{progressPercent}%</p>
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 divide-x divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
        <div className="px-5 py-4 sm:px-6">
          <p className="text-[11px] font-medium text-[var(--text-tertiary)]">Streak saat ini</p>
          <div className="mt-1 flex items-end gap-1">
            <p className="text-2xl font-bold text-[var(--text-primary)] leading-none">{currentStreak}</p>
            <p className="text-xs text-[var(--text-tertiary)] mb-0.5">hari</p>
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-tertiary)]">
            Best: <span className="font-semibold text-[var(--text-secondary)]">{bestStreak} hari</span>
          </p>
        </div>
        <div className="px-5 py-4 sm:px-6">
          <p className="text-[11px] font-medium text-[var(--text-tertiary)]">Hari berhasil</p>
          <div className="mt-1 flex items-end gap-1">
            <p className="text-2xl font-bold text-[var(--positive)] leading-none">{successDays}</p>
            <p className="text-xs text-[var(--text-tertiary)] mb-0.5">/ {totalDaysElapsed}</p>
          </div>
          <p className="mt-1 text-[11px] text-[var(--text-tertiary)]">
            Gagal: <span className="font-semibold text-[var(--negative)]">{failDays} hari</span>
          </p>
        </div>
      </div>

      {/* Saving progress */}
      <div className="px-5 py-4 sm:px-6 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-[var(--text-tertiary)]">Estimasi penghematan</p>
            <p className="mt-1 text-xl font-bold tracking-tight text-[var(--positive)] font-balance">{fmt(estimatedSaving)}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-medium text-[var(--text-tertiary)]">Target</p>
            <p className="mt-1 text-sm font-semibold text-[var(--text-secondary)] font-balance">{fmt(targetSaving)}</p>
          </div>
        </div>
        <div className="space-y-1">
          <div className="h-2 w-full rounded-full overflow-hidden" style={{ background: "var(--glass-bg-strong)" }}>
            <div className="h-full rounded-full bg-[var(--positive)] transition-all duration-700"
              style={{ width: `${savingPercent}%` }} />
          </div>
          <div className="flex justify-between text-[10px] text-[var(--text-tertiary)]">
            <span>{savingPercent}% dari target</span>
            {isExpired && status === "active" && (
              <span style={{ color: "var(--warning)" }} className="font-semibold">Tantangan berakhir</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
