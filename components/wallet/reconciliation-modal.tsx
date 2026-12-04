"use client"

import { useEffect, useState } from "react"
import { createBalanceAdjustment } from "@/lib/actions/wallet"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { DarkModalHeader } from "@/components/wallet/modal-header"
import { GlassButton } from "@/components/ui/glass-button"
import { GlassTextarea, CurrencyInput, DateInput } from "@/components/ui/glass-input"
import type { WalletWithBalance } from "@/types/wallet"

interface ReconciliationModalProps {
  defaultWalletId?: string | null
  onClose:   () => void
  onSuccess: () => void
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}

export function ReconciliationModal({ defaultWalletId, onClose, onSuccess }: ReconciliationModalProps) {
  const [wallets,      setWallets]      = useState<WalletWithBalance[]>([])
  const [isLoading,    setIsLoading]    = useState(true)
  const [walletId,     setWalletId]     = useState<string>(defaultWalletId ?? "")
  const [actualRaw,    setActualRaw]    = useState("0")
  const [actualDisp,   setActualDisp]   = useState("")
  const [reason,       setReason]       = useState("")
  const [date,         setDate]         = useState(new Date().toISOString().split("T")[0])
  const [isSaving,     setIsSaving]     = useState(false)
  const [error,        setError]        = useState("")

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

  const selectedWallet = wallets.find(w => w.id === walletId) ?? null
  const actualBalance  = Number(actualRaw) || 0
  const diff           = selectedWallet ? actualBalance - selectedWallet.balance : 0
  const hasDiff        = diff !== 0 && selectedWallet !== null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!walletId)       { setError("Pilih wallet"); return }
    if (!reason.trim())  { setError("Alasan penyesuaian wajib diisi"); return }
    if (!hasDiff)        { setError("Saldo sudah sama, tidak perlu penyesuaian"); return }
    setIsSaving(true)
    try {
      const r = await createBalanceAdjustment({ walletId, actualBalance, reason: reason.trim(), adjustmentDate: new Date(date) })
      if (r.success) { onSuccess(); onClose() }
      else setError(r.error ?? "Terjadi kesalahan")
    } finally { setIsSaving(false) }
  }

  const selectCls = "w-full rounded-[12px] border border-[var(--border)] bg-[var(--glass-bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-subtle)] disabled:opacity-50 transition-all"

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      <div
        className="relative w-full overflow-hidden rounded-t-[28px] sm:rounded-[28px] sm:max-w-sm animate-bottom-sheet sm:animate-scale-in"
        style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", boxShadow: "var(--shadow-float-value)" }}
      >
        <DarkModalHeader eyebrow="Rekonsiliasi" title="Sesuaikan Saldo" subtitle="Cocokkan saldo aplikasi dengan saldo sebenarnya" onClose={onClose} />

        <form onSubmit={handleSubmit}>
          <div className="px-5 py-5 space-y-4 max-h-[65vh] overflow-y-auto overscroll-contain">

            {/* Pilih wallet */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-tertiary)] mb-1.5">Wallet</p>
              {isLoading ? (
                <div className="h-11 rounded-[12px] animate-pulse" style={{ background: "var(--glass-bg-strong)" }} />
              ) : (
                <select value={walletId} onChange={e => { setWalletId(e.target.value); setActualDisp(""); setActualRaw("0") }}
                  disabled={isSaving} className={selectCls}>
                  <option value="">Pilih wallet</option>
                  {wallets.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              )}
            </div>

            {/* Preview saldo di aplikasi */}
            {selectedWallet && (
              <div className="rounded-[14px] px-4 py-3"
                style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}>
                <div className="flex items-center gap-3 mb-3">
                  <WalletIcon icon={selectedWallet.icon} color={selectedWallet.color} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-[var(--text-primary)]">{selectedWallet.name}</p>
                    <p className="text-xs text-[var(--text-tertiary)]">Wallet yang dipilih</p>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <p className="text-xs text-[var(--text-tertiary)]">Saldo di aplikasi</p>
                  <p className="text-sm font-bold text-[var(--text-primary)] font-balance">{fmt(selectedWallet.balance)}</p>
                </div>
              </div>
            )}

            {/* Saldo sebenarnya */}
            <CurrencyInput
              label="Saldo Sebenarnya"
              value={actualDisp}
              onChange={(raw, disp) => { setActualRaw(raw || "0"); setActualDisp(disp) }}
              disabled={isSaving || !selectedWallet}
            />

            {/* Visualisasi selisih */}
            {selectedWallet && actualDisp && (
              <div
                className="rounded-[14px] px-4 py-3 space-y-2"
                style={{
                  background: diff === 0 ? "var(--glass-bg-subtle)" : diff > 0 ? "var(--positive-subtle)" : "var(--negative-subtle)",
                  border: `1px solid ${diff === 0 ? "var(--border-subtle)" : diff > 0 ? "color-mix(in srgb, var(--positive) 25%, transparent)" : "color-mix(in srgb, var(--negative) 25%, transparent)"}`,
                }}
              >
                {[
                  { label: "Saldo di aplikasi",    value: fmt(selectedWallet.balance) },
                  { label: "Saldo sebenarnya",      value: fmt(actualBalance) },
                ].map(r => (
                  <div key={r.label} className="flex items-center justify-between">
                    <p className="text-xs text-[var(--text-secondary)]">{r.label}</p>
                    <p className="text-sm font-semibold text-[var(--text-primary)] font-balance">{r.value}</p>
                  </div>
                ))}
                <div className="h-px" style={{ background: "var(--border-subtle)" }} />
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[var(--text-secondary)]">Selisih</p>
                  <p className={`text-sm font-bold font-balance ${
                    diff === 0 ? "text-[var(--text-tertiary)]" : diff > 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"
                  }`}>
                    {diff > 0 ? "+" : ""}{fmt(diff)}
                  </p>
                </div>
                {diff === 0 && (
                  <p className="text-xs text-[var(--text-tertiary)] text-center">Saldo sudah sesuai</p>
                )}
              </div>
            )}

            {/* Tanggal */}
            <DateInput label="Tanggal Penyesuaian" value={date} onChange={e => setDate(e.target.value)} disabled={isSaving} />

            {/* Alasan */}
            <GlassTextarea
              label="Alasan"
              placeholder="cth. Koreksi saldo setelah cek mutasi bank"
              value={reason}
              onChange={e => setReason(e.target.value)}
              maxLength={300}
              rows={3}
              disabled={isSaving}
              hint={`${reason.length}/300 — wajib diisi`}
            />

            {/* Audit note */}
            <div className="flex items-start gap-2.5 rounded-[12px] px-4 py-3"
              style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}>
              <svg className="h-4 w-4 text-[var(--text-tertiary)] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <p className="text-xs text-[var(--text-tertiary)] leading-relaxed">
                Penyesuaian disimpan sebagai catatan audit permanen dan tidak dapat dihapus.
              </p>
            </div>

            {error && (
              <div className="rounded-[12px] px-3.5 py-2.5 text-sm text-[var(--negative)]"
                style={{ background: "var(--negative-subtle)", border: "1px solid color-mix(in srgb, var(--negative) 25%, transparent)" }}>
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-2.5 border-t border-[var(--border-subtle)] px-5 py-4 safe-area-bottom">
            <GlassButton type="button" variant="glass" size="md" fullWidth onClick={onClose} disabled={isSaving}>
              Batal
            </GlassButton>
            <GlassButton type="submit" variant="primary" size="md" fullWidth
              disabled={isSaving || !hasDiff || !reason.trim() || !walletId}
              loading={isSaving}>
              Simpan Penyesuaian
            </GlassButton>
          </div>
        </form>
      </div>
    </div>
  )
}
