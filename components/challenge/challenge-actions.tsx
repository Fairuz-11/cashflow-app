"use client"

import { useState } from "react"
import { completeChallenge, cancelChallenge } from "@/lib/actions/challenge"

interface ChallengeActionsProps {
  challengeId: string
  challengeName: string
  isExpired: boolean
  onSuccess: () => void
}

export function ChallengeActions({
  challengeId,
  challengeName,
  isExpired,
  onSuccess,
}: ChallengeActionsProps) {
  const [confirm, setConfirm]   = useState<"complete" | "cancel" | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError]       = useState("")

  const handleAction = async () => {
    if (!confirm) return
    setIsLoading(true)
    setError("")
    try {
      const result = confirm === "complete"
        ? await completeChallenge(challengeId)
        : await cancelChallenge(challengeId)

      if (result.success) {
        setConfirm(null)
        onSuccess()
      } else {
        setError(result.error ?? "Terjadi kesalahan")
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <>
      <div className="flex gap-2">
        <button
          onClick={() => setConfirm("complete")}
          className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 py-2.5 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 transition-colors"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
          Selesaikan
        </button>
        <button
          onClick={() => setConfirm("cancel")}
          className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
          Batalkan
        </button>
      </div>

      {/* Confirm modal */}
      {confirm && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => !isLoading && setConfirm(null)} />
          <div className="relative w-full bg-white rounded-t-2xl sm:rounded-2xl sm:max-w-xs px-5 py-6">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

            <p className="text-sm font-semibold text-slate-900 mb-1">
              {confirm === "complete" ? "Selesaikan tantangan?" : "Batalkan tantangan?"}
            </p>
            <p className="text-xs text-slate-400 mb-4">
              {confirm === "complete"
                ? "Tandai tantangan ini sebagai selesai. Kamu tidak bisa mengedit hari lagi setelahnya."
                : "Tantangan akan dihentikan dan tercatat sebagai dibatalkan."}
            </p>

            <div className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-2.5 mb-4">
              <p className="text-sm font-medium text-slate-700 truncate">{challengeName}</p>
            </div>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2 mb-3">{error}</p>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setConfirm(null)}
                disabled={isLoading}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors disabled:opacity-40"
              >
                Kembali
              </button>
              <button
                onClick={handleAction}
                disabled={isLoading}
                className={`flex-1 rounded-xl py-2.5 text-sm font-semibold text-white transition-colors disabled:opacity-40 flex items-center justify-center gap-2 ${
                  confirm === "complete"
                    ? "bg-emerald-600 hover:bg-emerald-700"
                    : "bg-red-500 hover:bg-red-600"
                }`}
              >
                {isLoading ? (
                  <>
                    <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                    Memproses...
                  </>
                ) : confirm === "complete" ? "Ya, Selesaikan" : "Ya, Batalkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
