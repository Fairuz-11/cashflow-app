"use client"

import { useState } from "react"
import { completeChallenge, cancelChallenge } from "@/lib/actions/challenge"
import { GlassButton } from "@/components/ui/glass-button"

interface ChallengeActionsProps {
  challengeId:   string
  challengeName: string
  isExpired:     boolean
  onSuccess:     () => void
}

export function ChallengeActions({ challengeId, challengeName, isExpired, onSuccess }: ChallengeActionsProps) {
  const [confirm,   setConfirm]   = useState<"complete" | "cancel" | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error,     setError]     = useState("")

  const handleAction = async () => {
    if (!confirm) return
    setIsLoading(true)
    setError("")
    try {
      const r = confirm === "complete"
        ? await completeChallenge(challengeId)
        : await cancelChallenge(challengeId)
      if (r.success) { setConfirm(null); onSuccess() }
      else setError(r.error ?? "Terjadi kesalahan")
    } finally { setIsLoading(false) }
  }

  return (
    <>
      <div className="flex gap-2">
        <GlassButton variant="positive" size="md" fullWidth onClick={() => setConfirm("complete")}
          leftIcon={<svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" /></svg>}>
          Selesaikan
        </GlassButton>
        <GlassButton variant="glass" size="md" onClick={() => setConfirm("cancel")}
          leftIcon={<svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>}>
          Batalkan
        </GlassButton>
      </div>

      {/* Confirm overlay */}
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => !isLoading && setConfirm(null)} />
          <div
            className="relative w-full overflow-hidden rounded-t-[28px] sm:rounded-[28px] sm:max-w-xs"
            style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", boxShadow: "var(--shadow-float-value)" }}
          >
            <div className="mx-auto mt-3 mb-0 h-1 w-10 rounded-full sm:hidden" style={{ background: "var(--border-strong)" }} />
            <div className="px-5 py-6 space-y-4">
              <div>
                <p className="text-sm font-bold text-[var(--text-primary)] mb-1">
                  {confirm === "complete" ? "Selesaikan tantangan?" : "Batalkan tantangan?"}
                </p>
                <p className="text-xs text-[var(--text-tertiary)]">
                  {confirm === "complete"
                    ? "Tandai tantangan sebagai selesai. Kamu tidak bisa mengedit hari lagi."
                    : "Tantangan akan dihentikan dan tercatat sebagai dibatalkan."}
                </p>
              </div>
              <div className="rounded-[12px] px-4 py-2.5" style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}>
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">{challengeName}</p>
              </div>
              {error && (
                <p className="text-xs text-[var(--negative)]">{error}</p>
              )}
              <div className="flex gap-2">
                <GlassButton variant="glass" size="md" fullWidth onClick={() => setConfirm(null)} disabled={isLoading}>
                  Kembali
                </GlassButton>
                <GlassButton
                  variant={confirm === "complete" ? "positive" : "danger"}
                  size="md"
                  fullWidth
                  onClick={handleAction}
                  loading={isLoading}
                >
                  {confirm === "complete" ? "Ya, Selesaikan" : "Ya, Batalkan"}
                </GlassButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
