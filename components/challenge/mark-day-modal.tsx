"use client"

import { useState } from "react"
import { markChallengeDay } from "@/lib/actions/challenge"
import { GlassButton } from "@/components/ui/glass-button"
import { cn } from "@/lib/cn"
import type { DayStatus } from "@/types/challenge"

interface MarkDayModalProps {
  challengeId:   string
  date:          Date
  currentStatus: DayStatus | null
  onClose:       () => void
  onSuccess:     () => void
}

const OPTIONS: {
  status: DayStatus; label: string; desc: string
  colorVar: string; bgVar: string; iconPath: string
}[] = [
  {
    status:   "success",
    label:    "Berhasil",
    desc:     "Tidak ada pengeluaran tidak penting hari ini",
    colorVar: "var(--positive)",
    bgVar:    "var(--positive-subtle)",
    iconPath: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    status:   "fail",
    label:    "Gagal",
    desc:     "Ada pengeluaran tidak penting hari ini",
    colorVar: "var(--negative)",
    bgVar:    "var(--negative-subtle)",
    iconPath: "M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z",
  },
  {
    status:   "skipped",
    label:    "Lewati",
    desc:     "Tandai hari ini sebagai hari libur tantangan",
    colorVar: "var(--text-secondary)",
    bgVar:    "var(--glass-bg-strong)",
    iconPath: "M13 9l3 3m0 0l-3 3m3-3H8m13 0a9 9 0 11-18 0 9 9 0 0118 0z",
  },
]

export function MarkDayModal({ challengeId, date, currentStatus, onClose, onSuccess }: MarkDayModalProps) {
  const [selected,  setSelected]  = useState<DayStatus | null>(currentStatus)
  const [note,      setNote]      = useState("")
  const [isSaving,  setIsSaving]  = useState(false)
  const [error,     setError]     = useState("")

  const dateLabel = date.toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  })

  const handleSave = async () => {
    if (!selected) return
    setIsSaving(true); setError("")
    try {
      const r = await markChallengeDay({ challengeId, date, status: selected, note: note.trim() || undefined })
      if (r.success) { onSuccess(); onClose() }
      else setError(r.error ?? "Terjadi kesalahan")
    } finally { setIsSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />
      <div
        className="relative w-full overflow-hidden rounded-t-[28px] sm:rounded-[28px] sm:max-w-sm animate-bottom-sheet sm:animate-scale-in"
        style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", boxShadow: "var(--shadow-float-value)" }}
      >
        {/* Handle + header */}
        <div className="mx-auto mt-3 h-1 w-10 rounded-full sm:hidden" style={{ background: "var(--border-strong)" }} />
        <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--border-subtle)]">
          <div>
            <p className="text-xs text-[var(--text-tertiary)]">Tandai hari</p>
            <p className="text-sm font-semibold text-[var(--text-primary)] capitalize">{dateLabel}</p>
          </div>
          <button onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[10px] text-[var(--text-tertiary)] hover:bg-[var(--glass-bg-strong)] hover:text-[var(--text-primary)] transition-colors">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-5 space-y-3">
          {OPTIONS.map(opt => {
            const isSelected = selected === opt.status
            return (
              <button key={opt.status} onClick={() => setSelected(opt.status)}
                className={cn(
                  "w-full flex items-center gap-3 rounded-[14px] border px-4 py-3 text-left transition-all press-effect",
                  isSelected
                    ? "ring-2 ring-offset-1"
                    : "border-[var(--border)] bg-[var(--glass-bg)] hover:bg-[var(--glass-bg-strong)]"
                )}
                style={isSelected ? {
                  background:  opt.bgVar,
                  borderColor: opt.colorVar,
                  outline: `2px solid ${opt.colorVar}`,
                  outlineOffset: "2px",
                } : {}}>
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px]"
                  style={{ background: opt.bgVar }}>
                  <svg className="h-5 w-5" fill="none" stroke={opt.colorVar} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={opt.iconPath} />
                  </svg>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold" style={{ color: isSelected ? opt.colorVar : "var(--text-primary)" }}>
                    {opt.label}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)] leading-snug mt-0.5">{opt.desc}</p>
                </div>
                {isSelected && (
                  <svg className="h-4 w-4 shrink-0" fill="none" stroke={opt.colorVar} viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            )
          })}

          {/* Catatan */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)] mb-1.5">
              Catatan <span className="text-[var(--text-disabled)] font-normal normal-case">(opsional)</span>
            </p>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="Apa yang terjadi hari ini?"
              maxLength={300}
              rows={2}
              disabled={isSaving}
              className="w-full rounded-[12px] border border-[var(--border)] bg-[var(--glass-bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-disabled)] resize-none focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-subtle)]"
            />
            <p className="text-right text-[10px] text-[var(--text-tertiary)] mt-1">{note.length}/300</p>
          </div>

          {error && (
            <p className="text-xs text-[var(--negative)] bg-[var(--negative-subtle)] rounded-[10px] px-3 py-2">{error}</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-2.5 border-t border-[var(--border-subtle)] px-5 py-4 safe-area-bottom">
          <GlassButton type="button" variant="glass" size="md" fullWidth onClick={onClose} disabled={isSaving}>
            Batal
          </GlassButton>
          <GlassButton variant="primary" size="md" fullWidth onClick={handleSave}
            disabled={!selected || isSaving} loading={isSaving}>
            Simpan
          </GlassButton>
        </div>
      </div>
    </div>
  )
}
