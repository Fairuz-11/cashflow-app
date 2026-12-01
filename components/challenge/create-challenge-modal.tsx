"use client"

import { useState } from "react"
import { createChallenge } from "@/lib/actions/challenge"
import type { ChallengeDuration } from "@/types/challenge"

interface CreateChallengeModalProps {
  onClose: () => void
  onSuccess: () => void
}

const DURATIONS: { days: ChallengeDuration; label: string; desc: string }[] = [
  { days: 7,  label: "7 Hari",  desc: "Tantangan mingguan" },
  { days: 14, label: "14 Hari", desc: "Dua minggu" },
  { days: 30, label: "30 Hari", desc: "Tantangan bulanan" },
]

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID").format(n)
}

export function CreateChallengeModal({ onClose, onSuccess }: CreateChallengeModalProps) {
  const [name, setName]               = useState("")
  const [duration, setDuration]       = useState<ChallengeDuration>(7)
  const [targetRaw, setTargetRaw]     = useState("")
  const [isSaving, setIsSaving]       = useState(false)
  const [error, setError]             = useState("")

  const targetNumber = Number(targetRaw.replace(/\D/g, ""))

  const handleTargetInput = (val: string) => {
    // Hanya angka
    const digits = val.replace(/\D/g, "")
    setTargetRaw(digits ? fmt(Number(digits)) : "")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!name.trim()) { setError("Nama tantangan wajib diisi"); return }
    if (!targetNumber || targetNumber <= 0) { setError("Target penghematan wajib diisi"); return }

    setIsSaving(true)
    try {
      const result = await createChallenge({
        name: name.trim(),
        durationDays: duration,
        targetSaving: targetNumber,
        startDate: new Date(),
      })
      if (result.success) {
        onSuccess()
        onClose()
      } else {
        setError(result.error ?? "Terjadi kesalahan")
      }
    } finally {
      setIsSaving(false)
    }
  }

  const dailyTarget = duration > 0 && targetNumber > 0
    ? Math.round(targetNumber / duration)
    : 0

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full bg-white rounded-t-3xl sm:rounded-2xl sm:max-w-sm overflow-hidden"
        style={{ boxShadow: "0 24px 64px -12px rgba(15,23,42,0.25)" }}>

        {/* Header dark */}
        <div className="relative overflow-hidden px-5 pt-5 pb-5"
          style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)" }}>
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)" }}
            aria-hidden="true" />

          {/* Handle bar mobile */}
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-300/70">
                No-Spend Challenge
              </p>
              <h2 className="mt-1 text-lg font-bold text-white">Mulai Tantangan Baru</h2>
              <p className="mt-0.5 text-xs text-white/40">
                Tantangan untuk mengurangi pengeluaran tidak penting
              </p>
            </div>
            <button onClick={onClose}
              className="rounded-lg p-1.5 text-white/40 hover:text-white/70 hover:bg-white/10 transition-colors">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4">

          {/* Name */}
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1.5 block">
              Nama Tantangan
            </label>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="cth. Hemat Makan Siang"
              maxLength={60}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1.5 block">
              Durasi
            </label>
            <div className="grid grid-cols-3 gap-2">
              {DURATIONS.map(d => (
                <button
                  key={d.days}
                  type="button"
                  onClick={() => setDuration(d.days)}
                  className={`flex flex-col items-center rounded-xl border py-3 text-center transition-all ${
                    duration === d.days
                      ? "border-slate-900 bg-slate-900 text-white"
                      : "border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span className="text-base font-bold leading-none">{d.days}</span>
                  <span className={`text-[10px] mt-1 ${duration === d.days ? "text-white/60" : "text-slate-400"}`}>
                    hari
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Target saving */}
          <div>
            <label className="text-xs font-semibold text-slate-600 mb-1.5 block">
              Target Penghematan
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={targetRaw}
                onChange={e => handleTargetInput(e.target.value)}
                placeholder="0"
                className="w-full rounded-xl border border-slate-200 pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
              />
            </div>
            {dailyTarget > 0 && (
              <p className="mt-1.5 text-xs text-slate-400">
                ≈ <span className="font-semibold text-slate-600">Rp {fmt(dailyTarget)}</span> per hari
              </p>
            )}
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}
        </form>

        {/* Footer */}
        <div className="flex gap-2.5 border-t border-slate-100 px-5 py-4">
          <button type="button" onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            Batal
          </button>
          <button
            onClick={handleSubmit as unknown as React.MouseEventHandler}
            disabled={isSaving}
            className="flex-1 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                Memulai...
              </>
            ) : "Mulai Tantangan"}
          </button>
        </div>
      </div>
    </div>
  )
}
