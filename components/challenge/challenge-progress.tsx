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
    name,
    durationDays,
    targetSaving,
    successDays,
    failDays,
    currentStreak,
    bestStreak,
    progressPercent,
    estimatedSaving,
    totalDaysElapsed,
    isExpired,
    status,
  } = challenge

  const savingPercent = targetSaving > 0
    ? Math.min(100, Math.round((estimatedSaving / targetSaving) * 100))
    : 0

  const statusLabel: Record<string, { text: string; color: string; dot: string }> = {
    active:    { text: "Sedang berjalan", color: "text-emerald-600", dot: "bg-emerald-500" },
    completed: { text: "Selesai",         color: "text-blue-600",    dot: "bg-blue-500"    },
    cancelled: { text: "Dibatalkan",      color: "text-slate-500",   dot: "bg-slate-400"   },
  }
  const badge = statusLabel[status] ?? statusLabel.active

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
      style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}>

      {/* ── Dark header ── */}
      <div className="relative overflow-hidden px-5 py-5 sm:px-6"
        style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)" }}>
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)" }}
          aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)" }}
          aria-hidden="true" />

        <div className="relative">
          {/* Status badge */}
          <div className="flex items-center gap-1.5 mb-3">
            <span className={`h-1.5 w-1.5 rounded-full ${badge.dot} ${status === "active" ? "animate-pulse" : ""}`} />
            <p className={`text-[11px] font-semibold uppercase tracking-widest ${badge.color}`}>
              {badge.text}
            </p>
          </div>

          <h2 className="text-lg font-bold text-white sm:text-xl">{name}</h2>
          <p className="mt-0.5 text-xs text-white/40">{durationDays} hari · dimulai {new Date(challenge.startDate).toLocaleDateString("id-ID", { day: "numeric", month: "long" })}</p>

          {/* Progress bar */}
          <div className="mt-4 space-y-1.5">
            <div className="flex justify-between text-[11px]">
              <span className="text-white/50">Progress tantangan</span>
              <span className="text-white/70 font-semibold">{totalDaysElapsed}/{durationDays} hari</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-blue-400 transition-all duration-700"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <p className="text-right text-[10px] text-white/30">{progressPercent}%</p>
          </div>
        </div>
      </div>

      {/* ── Stats grid ── */}
      <div className="grid grid-cols-2 divide-x divide-slate-100 border-b border-slate-100">
        {/* Streak */}
        <div className="px-5 py-4 sm:px-6">
          <p className="text-[11px] font-medium text-slate-400">Streak saat ini</p>
          <div className="mt-1 flex items-end gap-1">
            <p className="text-2xl font-bold text-slate-900 leading-none">{currentStreak}</p>
            <p className="text-xs text-slate-400 mb-0.5">hari</p>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Best: <span className="font-semibold text-slate-600">{bestStreak} hari</span>
          </p>
        </div>

        {/* Success rate */}
        <div className="px-5 py-4 sm:px-6">
          <p className="text-[11px] font-medium text-slate-400">Hari berhasil</p>
          <div className="mt-1 flex items-end gap-1">
            <p className="text-2xl font-bold text-emerald-600 leading-none">{successDays}</p>
            <p className="text-xs text-slate-400 mb-0.5">/ {totalDaysElapsed}</p>
          </div>
          <p className="mt-1 text-[11px] text-slate-400">
            Gagal: <span className="font-semibold text-red-500">{failDays} hari</span>
          </p>
        </div>
      </div>

      {/* ── Saving progress ── */}
      <div className="px-5 py-4 sm:px-6 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-medium text-slate-400">Estimasi penghematan</p>
            <p className="mt-1 text-xl font-bold tracking-tight text-emerald-600">{fmt(estimatedSaving)}</p>
          </div>
          <div className="text-right">
            <p className="text-[11px] font-medium text-slate-400">Target</p>
            <p className="mt-1 text-sm font-semibold text-slate-700">{fmt(targetSaving)}</p>
          </div>
        </div>

        {/* Saving bar */}
        <div className="space-y-1">
          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-700"
              style={{ width: `${savingPercent}%` }}
            />
          </div>
          <div className="flex justify-between text-[10px] text-slate-400">
            <span>{savingPercent}% dari target</span>
            {isExpired && status === "active" && (
              <span className="text-orange-500 font-semibold">Tantangan berakhir</span>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
