"use client"

import { useState } from "react"
import { createChallenge } from "@/lib/actions/challenge"
import { DarkModalHeader } from "@/components/wallet/modal-header"
import { GlassButton } from "@/components/ui/glass-button"
import { GlassInput, CurrencyInput } from "@/components/ui/glass-input"
import { cn } from "@/lib/cn"
import type { ChallengeDuration } from "@/types/challenge"

interface CreateChallengeModalProps {
  onClose:   () => void
  onSuccess: () => void
}

const DURATIONS: { days: ChallengeDuration; label: string; desc: string }[] = [
  { days: 7,  label: "7 Hari",  desc: "Tantangan mingguan" },
  { days: 14, label: "14 Hari", desc: "Dua minggu"         },
  { days: 30, label: "30 Hari", desc: "Tantangan bulanan"  },
]

export function CreateChallengeModal({ onClose, onSuccess }: CreateChallengeModalProps) {
  const [name,       setName]       = useState("")
  const [duration,   setDuration]   = useState<ChallengeDuration>(7)
  const [targetRaw,  setTargetRaw]  = useState("0")
  const [targetDisp, setTargetDisp] = useState("")
  const [isSaving,   setIsSaving]   = useState(false)
  const [error,      setError]      = useState("")

  const dailyTarget = duration > 0 && Number(targetRaw) > 0
    ? Math.round(Number(targetRaw) / duration) : 0

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!name.trim())          { setError("Nama tantangan wajib diisi"); return }
    if (!Number(targetRaw))    { setError("Target penghematan wajib diisi"); return }
    setIsSaving(true)
    try {
      const r = await createChallenge({
        name: name.trim(), durationDays: duration,
        targetSaving: Number(targetRaw), startDate: new Date(),
      })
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
        <DarkModalHeader eyebrow="No-Spend Challenge" title="Mulai Tantangan Baru" subtitle="Kurangi pengeluaran tidak penting" onClose={onClose} />

        <form onSubmit={handleSubmit}>
          <div className="px-5 py-5 space-y-4 max-h-[65vh] overflow-y-auto overscroll-contain">

            {/* Nama */}
            <GlassInput label="Nama Tantangan" type="text" value={name} onChange={e => setName(e.target.value)}
              placeholder="cth. Hemat Makan Siang" maxLength={60} required disabled={isSaving} />

            {/* Durasi */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-1.5">Durasi</p>
              <div className="grid grid-cols-3 gap-2">
                {DURATIONS.map(d => (
                  <button key={d.days} type="button" onClick={() => setDuration(d.days)}
                    className={cn(
                      "flex flex-col items-center rounded-[12px] border py-3 text-center transition-all press-effect",
                      duration === d.days
                        ? "border-[var(--accent)] bg-[var(--accent-subtle)]"
                        : "border-[var(--border)] bg-[var(--glass-bg)] hover:border-[var(--border-strong)]"
                    )}>
                    <span className={cn("text-base font-bold leading-none",
                      duration === d.days ? "text-[var(--accent)]" : "text-[var(--text-primary)]")}>
                      {d.days}
                    </span>
                    <span className={cn("text-[10px] mt-1",
                      duration === d.days ? "text-[var(--accent)]" : "text-[var(--text-tertiary)]")}>
                      hari
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Target */}
            <CurrencyInput
              label="Target Penghematan"
              value={targetDisp}
              onChange={(raw, disp) => { setTargetRaw(raw || "0"); setTargetDisp(disp) }}
              disabled={isSaving}
              hint={dailyTarget > 0
                ? `≈ Rp ${dailyTarget.toLocaleString("id-ID")} per hari`
                : undefined}
            />

            {error && (
              <div className="rounded-[12px] px-3.5 py-2.5 text-sm text-[var(--negative)]"
                style={{ background: "var(--negative-subtle)", border: "1px solid color-mix(in srgb, var(--negative) 25%, transparent)" }}>
                {error}
              </div>
            )}
          </div>

          <div className="flex gap-2.5 border-t border-[var(--border-subtle)] px-5 py-4 safe-area-bottom">
            <GlassButton type="button" variant="glass" size="md" fullWidth onClick={onClose} disabled={isSaving}>
              Batal
            </GlassButton>
            <GlassButton type="submit" variant="primary" size="md" fullWidth loading={isSaving}>
              Mulai Tantangan
            </GlassButton>
          </div>
        </form>
      </div>
    </div>
  )
}
