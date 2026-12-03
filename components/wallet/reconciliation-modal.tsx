"use client"

import { useEffect, useState } from "react"
import { createBalanceAdjustment } from "@/lib/actions/wallet"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import type { WalletWithBalance } from "@/types/wallet"

interface ReconciliationModalProps {
  /** Pre-select wallet (opsional) */
  defaultWalletId?: string | null
  onClose:   () => void
  onSuccess: () => void
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(n)
}

function fmtInput(val: string): string {
  const digits = val.replace(/\D/g, "")
  return digits ? Number(digits).toLocaleString("id-ID") : ""
}

export function ReconciliationModal({
  defaultWalletId,
  onClose,
  onSuccess,
}: ReconciliationModalProps) {
  const [wallets,       setWallets]       = useState<WalletWithBalance[]>([])
  const [isLoading,     setIsLoading]     = useState(true)
  const [walletId,      setWalletId]      = useState<string>(defaultWalletId ?? "")
  const [actualDisp,    setActualDisp]    = useState("")
  const [actualRaw,     setActualRaw]     = useState("0")
  const [reason,        setReason]        = useState("")
  const [date,          setDate]          = useState(new Date().toISOString().split("T")[0])
  const [isSaving,      setIsSaving]      = useState(false)
  const [error,         setError]         = useState("")

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/wallet")
        if (res.ok) {
          const data: WalletWithBalance[] = await res.json()
          const active = data.filter(w => w.status === "active")
          setWallets(active)
          if (!defaultWalletId && active.length === 1) setWalletId(active[0].id)
        }
      } catch {}
      finally { setIsLoading(false) }
    }
    void load()
  }, [defaultWalletId])

  const selectedWallet  = wallets.find(w => w.id === walletId) ?? null
  const actualBalance   = Number(actualRaw) || 0
  const diff            = selectedWallet ? actualBalance - selectedWallet.balance : 0
  const hasDiff         = diff !== 0 && selectedWallet !== null

  const handleActualInput = (val: string) => {
    const digits = val.replace(/\D/g, "")
    setActualRaw(digits || "0")
    setActualDisp(fmtInput(val))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!walletId)       { setError("Pilih wallet"); return }
    if (!reason.trim())  { setError("Alasan penyesuaian wajib diisi"); return }
    if (!hasDiff)        { setError("Saldo sudah sama, tidak perlu penyesuaian"); return }

    setIsSaving(true)
    try {
      const result = await createBalanceAdjustment({
        walletId,
        actualBalance,
        reason: reason.trim(),
        adjustmentDate: new Date(date),
      })
      if (result.success) { onSuccess(); onClose() }
      else setError(result.error ?? "Terjadi kesalahan")
    } finally { setIsSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div
        className="relative w-full bg-white rounded-t-3xl sm:rounded-2xl sm:max-w-sm overflow-hidden"
        style={{ boxShadow: "0 24px 64px -12px rgba(15,23,42,0.25)" }}
      >
        {/* Header */}
        <div
          className="relative overflow-hidden px-5 pt-5 pb-5"
          style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)" }}
        >
          <div
            className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)" }}
            aria-hidden="true"
          />
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-300/70">
                Rekonsiliasi Saldo
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-white">Sesuaikan Saldo</h2>
              <p className="mt-0.5 text-xs text-white/40">
                Cocokkan saldo aplikasi dengan saldo sebenarnya
              </p>
            </div>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-white/40 hover:text-white/70 hover:bg-white/10 transition-colors"
            >
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit}>
          <div className="px-5 py-5 space-y-4 max-h-[65vh] overflow-y-auto">

            {/* Pilih wallet */}
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">Wallet</p>
              {isLoading ? (
                <div className="h-11 rounded-xl border border-slate-200 bg-slate-50 animate-pulse" />
              ) : (
                <select
                  value={walletId}
                  onChange={e => { setWalletId(e.target.value); setActualDisp(""); setActualRaw("0") }}
                  disabled={isSaving}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50"
                >
                  <option value="">Pilih wallet</option>
                  {wallets.map(w => (
                    <option key={w.id} value={w.id}>{w.name}</option>
                  ))}
                </select>
              )}
            </div>

            {/* Preview saldo di aplikasi */}
            {selectedWallet && (
              <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                <div className="flex items-center gap-3 mb-3">
                  <WalletIcon icon={selectedWallet.icon} color={selectedWallet.color} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{selectedWallet.name}</p>
                    <p className="text-xs text-slate-400">Wallet yang dipilih</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-slate-500">Saldo di aplikasi</p>
                  <p className="text-sm font-bold text-slate-900">{fmt(selectedWallet.balance)}</p>
                </div>
              </div>
            )}

            {/* Saldo sebenarnya */}
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">
                Saldo sebenarnya <span className="text-red-500">*</span>
              </p>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={actualDisp}
                  onChange={e => handleActualInput(e.target.value)}
                  placeholder="Masukkan saldo sebenarnya"
                  disabled={isSaving || !selectedWallet}
                  className="w-full rounded-xl border border-slate-200 pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50"
                />
              </div>
            </div>

            {/* Visualisasi selisih */}
            {selectedWallet && actualDisp && (
              <div className={`rounded-xl border px-4 py-3 ${
                diff === 0
                  ? "border-slate-200 bg-slate-50"
                  : diff > 0
                    ? "border-emerald-200 bg-emerald-50"
                    : "border-red-200 bg-red-50"
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-slate-500">Saldo di aplikasi</p>
                  <p className="text-sm font-semibold text-slate-700">{fmt(selectedWallet.balance)}</p>
                </div>
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs font-medium text-slate-500">Saldo sebenarnya</p>
                  <p className="text-sm font-semibold text-slate-700">{fmt(actualBalance)}</p>
                </div>
                <div className="h-px bg-slate-200 my-2" />
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-slate-600">Selisih</p>
                  <p className={`text-sm font-bold ${
                    diff === 0 ? "text-slate-500" : diff > 0 ? "text-emerald-600" : "text-red-600"
                  }`}>
                    {diff > 0 ? "+" : ""}{fmt(diff)}
                  </p>
                </div>
                {diff === 0 && (
                  <p className="mt-2 text-xs text-slate-500 text-center">
                    Saldo sudah sesuai, tidak perlu penyesuaian
                  </p>
                )}
              </div>
            )}

            {/* Tanggal */}
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">Tanggal penyesuaian</p>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                disabled={isSaving}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
              />
            </div>

            {/* Alasan */}
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">
                Alasan <span className="text-red-500">*</span>
              </p>
              <textarea
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="cth. Koreksi saldo setelah cek mutasi bank, ada biaya admin yang belum tercatat"
                maxLength={300}
                rows={3}
                disabled={isSaving}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 resize-none focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
              />
              <p className="mt-1 text-right text-[10px] text-slate-400">{reason.length}/300</p>
            </div>

            {/* Info audit */}
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
              <svg className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <p className="text-xs text-slate-500 leading-relaxed">
                Penyesuaian disimpan sebagai catatan audit. Saldo sebelum dan sesudah akan tercatat permanen dan tidak dapat dihapus.
              </p>
            </div>

            {error && (
              <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-2.5 border-t border-slate-100 px-5 py-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={isSaving || !hasDiff || !reason.trim() || !walletId}
              className="flex-1 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <>
                  <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Menyimpan...
                </>
              ) : "Simpan Penyesuaian"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
