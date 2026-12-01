"use client"

import { useState } from "react"
import type { DayStatus } from "@/types/challenge"
import { markChallengeDay } from "@/lib/actions/challenge"

interface MarkDayModalProps {
  challengeId: string
  date: Date
  currentStatus: DayStatus | null
  onClose: () => void
  onSuccess: () => void
}

const OPTIONS: { status: DayStatus; label: string; desc: string; color: string; bg: string; icon: React.ReactNode }[] = [
  {
    status: "success",
    label: "Berhasil",
    desc: "Tidak ada pengeluaran tidak penting hari ini",
    color: "text-emerald-700",
    bg: "border-emerald-200 bg-emerald-50 hover:bg-emerald-100",
    icon: (
      <svg className="h-5 w-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    status: "fail",
    label: "Gagal",
    desc: "Ada pengeluaran tidak penting hari ini",
    color: "text-red-700",
    bg: "border-red-200 bg-red-50 hover:bg-red-100",
    icon: (
      <svg className="h-5 w-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
  {
    status: "skipped",
    label: "Lewati",
    desc: "Tandai hari ini sebagai hari libur tantangan",
    color: "text-slate-600",
    bg: "border-slate-200 bg-slate-50 hover:bg-slate-100",
    icon: (
      <svg className="h-5 w-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    ),
  },
]

export function MarkDayModal({
  challengeId,
  date,
  currentStatus,
  onClose,
  onSuccess,
}: MarkDayModalProps) {
  const [selected, setSelected] = useState<DayStatus | null>(currentStatus)
  const [note, setNote] = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState("")

  const dateLabel = date.toLocaleDateString("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  const handleSave = async () => {
    if (!selected) return
    setIsSaving(true)
    setError("")
    try {
      const result = await markChallengeDay({
        challengeId,
        date,
        status: selected,
        note: note.trim() || undefined,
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

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full bg-white rounded-t-3xl sm:rounded-2xl sm:max-w-sm overflow-hidden"
        style={{ boxShadow: "0 24px 64px -12px rgba(15,23,42,0.25)" }}>

        {/* Handle bar mobile */}
        <div className="mx-auto mt-3 mb-1 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

        {/* Header */}
        <div className="px-5 pt-4 pb-3 border-b border-slate-100">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-400">Tandai hari</p>
              <p className="text-sm font-semibold text-slate-900 capitalize">{dateLabel}</p>
            </div>
            <button onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Options */}
        <div className="px-5 py-4 space-y-2.5">
          {OPTIONS.map(opt => (
            <button
              key={opt.status}
              onClick={() => setSelected(opt.status)}
              className={`w-full flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition-all ${
                selected === opt.status
                  ? opt.bg + " ring-2 ring-offset-1 " + (
                      opt.status === "success" ? "ring-emerald-400" :
                      opt.status === "fail" ? "ring-red-400" : "ring-slate-400"
                    )
                  : "border-slate-200 bg-white hover:bg-slate-50"
              }`}
            >
              <span className="shrink-0">{opt.icon}</span>
              <div className="min-w-0">
                <p className={`text-sm font-semibold ${selected === opt.status ? opt.color : "text-slate-800"}`}>
                  {opt.label}
                </p>
                <p className="text-xs text-slate-400 leading-snug mt-0.5">{opt.desc}</p>
              </div>
              {selected === opt.status && (
                <svg className={`ml-auto h-4 w-4 shrink-0 ${opt.color}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          ))}

          {/* Catatan opsional */}
          <div className="pt-1">
            <label className="text-xs font-medium text-slate-500 mb-1.5 block">
              Catatan <span className="text-slate-300">(opsional)</span>
            </label>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Apa yang terjadi hari ini?"
              maxLength={300}
              rows={2}
              className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 resize-none focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
            />
            <p className="text-right text-[10px] text-slate-400 mt-1">{note.length}/300</p>
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-2.5 border-t border-slate-100 px-5 py-4">
          <button onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            Batal
          </button>
          <button
            onClick={handleSave}
            disabled={!selected || isSaving}
            className="flex-1 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                Menyimpan...
              </>
            ) : "Simpan"}
          </button>
        </div>
      </div>
    </div>
  )
}
