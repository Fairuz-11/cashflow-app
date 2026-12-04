"use client"

import { useEffect, useState } from "react"
import { createExternalTransfer } from "@/lib/actions/wallet"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { DarkModalHeader } from "@/components/wallet/modal-header"
import { GlassButton } from "@/components/ui/glass-button"
import { GlassInput, GlassTextarea, CurrencyInput, DateInput } from "@/components/ui/glass-input"
import type { WalletWithBalance } from "@/types/wallet"

interface ExternalTransferModalProps {
  defaultWalletId?: string | null
  onClose:   () => void
  onSuccess: () => void
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}

export function ExternalTransferModal({ defaultWalletId, onClose, onSuccess }: ExternalTransferModalProps) {
  const [wallets,       setWallets]       = useState<WalletWithBalance[]>([])
  const [isLoading,     setIsLoading]     = useState(true)
  const [walletId,      setWalletId]      = useState<string>(defaultWalletId ?? "")
  const [amountRaw,     setAmountRaw]     = useState("0")
  const [amountDisplay, setAmountDisplay] = useState("")
  const [recipient,     setRecipient]     = useState("")
  const [note,          setNote]          = useState("")
  const [reference,     setReference]     = useState("")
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

  const selectedWallet     = wallets.find(w => w.id === walletId) ?? null
  const amount             = Number(amountRaw) || 0
  const insufficientBalance = selectedWallet !== null && amount > selectedWallet.balance

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!walletId)         { setError("Pilih wallet sumber"); return }
    if (!recipient.trim()) { setError("Penerima tidak boleh kosong"); return }
    if (amount <= 0)       { setError("Nominal harus lebih dari 0"); return }
    if (insufficientBalance) { setError(`Saldo tidak cukup. Tersedia: ${fmt(selectedWallet!.balance)}`); return }

    setIsSaving(true)
    try {
      const r = await createExternalTransfer({
        walletId, amount, recipient: recipient.trim(),
        note: note.trim() || undefined, reference: reference.trim() || undefined,
        transferDate: new Date(date),
      })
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
        <DarkModalHeader eyebrow="Transfer Keluar" title="Catat Transfer" subtitle="Kirim uang ke rekening di luar aplikasi" onClose={onClose} />

        <form onSubmit={handleSubmit}>
          <div className="px-5 py-5 space-y-4 max-h-[65vh] overflow-y-auto overscroll-contain">

            {/* Wallet sumber */}
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wide text-[var(--text-tertiary)] mb-1.5">
                Wallet Sumber
              </p>
              {isLoading ? (
                <div className="h-11 rounded-[12px] animate-pulse" style={{ background: "var(--glass-bg-strong)" }} />
              ) : (
                <select value={walletId} onChange={e => setWalletId(e.target.value)}
                  disabled={isSaving} className={selectCls}>
                  <option value="">Pilih wallet</option>
                  {wallets.map(w => <option key={w.id} value={w.id}>{w.name} — {fmt(w.balance)}</option>)}
                </select>
              )}
            </div>

            {/* Preview saldo */}
            {selectedWallet && (
              <div className="flex items-center gap-3 rounded-[14px] px-4 py-3"
                style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}>
                <WalletIcon icon={selectedWallet.icon} color={selectedWallet.color} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{selectedWallet.name}</p>
                  <p className="text-xs text-[var(--text-tertiary)]">Saldo tersedia</p>
                </div>
                <p className={`text-sm font-bold font-balance shrink-0 ${selectedWallet.balance < 0 ? "text-[var(--negative)]" : "text-[var(--text-primary)]"}`}>
                  {fmt(selectedWallet.balance)}
                </p>
              </div>
            )}

            {/* Penerima */}
            <GlassInput
              label="Penerima"
              type="text"
              placeholder="cth. Budi Santoso / 089123456789"
              value={recipient}
              onChange={e => setRecipient(e.target.value)}
              maxLength={100}
              required
              disabled={isSaving}
            />

            {/* Nominal */}
            <CurrencyInput
              label="Nominal"
              value={amountDisplay}
              onChange={(raw, display) => { setAmountRaw(raw || "0"); setAmountDisplay(display) }}
              error={insufficientBalance ? `Saldo tidak cukup. Tersedia ${fmt(selectedWallet!.balance)}` : undefined}
              disabled={isSaving}
            />

            {/* Tanggal */}
            <DateInput label="Tanggal" value={date} onChange={e => setDate(e.target.value)} disabled={isSaving} />

            {/* Referensi */}
            <GlassInput
              label="Nomor Referensi"
              type="text"
              placeholder="cth. TRF20250101001"
              value={reference}
              onChange={e => setReference(e.target.value)}
              maxLength={100}
              disabled={isSaving}
              hint="Opsional"
            />

            {/* Catatan */}
            <GlassTextarea
              label="Catatan"
              placeholder="cth. Bayar cicilan motor"
              value={note}
              onChange={e => setNote(e.target.value)}
              maxLength={300}
              rows={2}
              disabled={isSaving}
              hint="Opsional"
            />

            {/* Disclaimer */}
            <div className="flex items-start gap-2.5 rounded-[12px] px-4 py-3"
              style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}>
              <svg className="h-4 w-4 text-[var(--text-tertiary)] shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-xs text-[var(--text-tertiary)] leading-relaxed">
                Pencatatan manual. Aplikasi tidak benar-benar mengirim uang.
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
              disabled={isSaving || insufficientBalance || !walletId || !recipient.trim() || amount <= 0}
              loading={isSaving}>
              Catat Transfer
            </GlassButton>
          </div>
        </form>
      </div>
    </div>
  )
}
