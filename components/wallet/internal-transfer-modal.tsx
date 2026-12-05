"use client"

import { useEffect, useState } from "react"
import { createInternalTransfer } from "@/lib/actions/wallet"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { DarkModalHeader } from "@/components/wallet/modal-header"
import { GlassButton } from "@/components/ui/glass-button"
import { CurrencyInput, DateInput, GlassInput } from "@/components/ui/glass-input"
import type { WalletWithBalance } from "@/types/wallet"

interface InternalTransferModalProps {
  defaultFromId?: string | null
  onClose:   () => void
  onSuccess: () => void
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}

export function InternalTransferModal({ defaultFromId, onClose, onSuccess }: InternalTransferModalProps) {
  const [wallets,       setWallets]       = useState<WalletWithBalance[]>([])
  const [isLoading,     setIsLoading]     = useState(true)
  const [fromId,        setFromId]        = useState<string>(defaultFromId ?? "")
  const [toId,          setToId]          = useState<string>("")
  const [amountRaw,     setAmountRaw]     = useState("0")
  const [amountDisplay, setAmountDisplay] = useState("")
  const [note,          setNote]          = useState("")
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
          if (!defaultFromId && active.length === 1) setFromId(active[0].id)
        }
      } catch {}
      finally { setIsLoading(false) }
    }
    void load()
  }, [defaultFromId])

  const fromWallet          = wallets.find(w => w.id === fromId) ?? null
  const toWallet            = wallets.find(w => w.id === toId)   ?? null
  const amount              = Number(amountRaw) || 0
  const insufficientBalance = fromWallet !== null && amount > fromWallet.balance
  const fromOptions         = wallets.filter(w => w.id !== toId)
  const toOptions           = wallets.filter(w => w.id !== fromId)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!fromId)              { setError("Pilih wallet asal"); return }
    if (!toId)                { setError("Pilih wallet tujuan"); return }
    if (fromId === toId)      { setError("Wallet asal dan tujuan harus berbeda"); return }
    if (amount <= 0)          { setError("Nominal harus lebih dari 0"); return }
    if (insufficientBalance)  { setError(`Saldo tidak cukup. Tersedia: ${fmt(fromWallet!.balance)}`); return }

    setIsSaving(true)
    try {
      const r = await createInternalTransfer({ fromWalletId: fromId, toWalletId: toId, amount, note: note.trim() || undefined, transferDate: new Date(date) })
      if (r.success) { onSuccess(); onClose() }
      else setError(r.error ?? "Terjadi kesalahan")
    } finally { setIsSaving(false) }
  }

  /* Select styling — shared */
  const selectCls = "w-full rounded-[12px] border border-[var(--border)] bg-[var(--glass-bg)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-subtle)] disabled:opacity-50 transition-all"

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      <div
        className="relative w-full overflow-hidden rounded-t-[28px] sm:rounded-[28px] sm:max-w-sm animate-bottom-sheet sm:animate-scale-in"
        style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", boxShadow: "var(--shadow-float-value)" }}
      >
        <DarkModalHeader eyebrow="Transfer Internal" title="Pindah Saldo" subtitle="Pindahkan saldo antar wallet kamu" onClose={onClose} />

        <form onSubmit={handleSubmit}>
          <div className="px-5 py-5 space-y-4 max-h-[65vh] overflow-y-auto overscroll-contain">

            {/* From → Arrow → To */}
            <div className="flex items-end gap-2">
              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-semibold text-[var(--text-tertiary)] mb-1.5 uppercase tracking-wide">Dari</p>
                <select value={fromId} onChange={e => { setFromId(e.target.value); if (e.target.value === toId) setToId("") }}
                  disabled={isLoading || isSaving} className={selectCls}>
                  <option value="">Pilih wallet</option>
                  {fromOptions.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>

              <div className="flex h-10 w-10 items-center justify-center rounded-full shrink-0 mb-0.5"
                style={{ background: "var(--glass-bg-strong)", border: "1px solid var(--border)" }}>
                <svg className="h-4 w-4 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-[11px] font-semibold text-[var(--text-tertiary)] mb-1.5 uppercase tracking-wide">Ke</p>
                <select value={toId} onChange={e => setToId(e.target.value)}
                  disabled={isLoading || isSaving || !fromId} className={selectCls}>
                  <option value="">Pilih wallet</option>
                  {toOptions.map(w => <option key={w.id} value={w.id}>{w.name}</option>)}
                </select>
              </div>
            </div>

            {/* Wallet balance preview */}
            {(fromWallet || toWallet) && (
              <div className="grid grid-cols-2 gap-2">
                {([
                  fromWallet ? { w: fromWallet, label: "Saldo tersedia" } : null,
                  toWallet   ? { w: toWallet,   label: "Saldo saat ini"  } : null,
                ] as ({ w: WalletWithBalance; label: string } | null)[])
                  .filter((x): x is { w: WalletWithBalance; label: string } => x !== null)
                  .map(({ w, label }) => (
                  <div key={w.id} className="rounded-[14px] px-3 py-3"
                    style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}>
                    <div className="flex items-center gap-2 mb-1.5">
                      <WalletIcon icon={w.icon} color={w.color} size="xs" />
                      <p className="text-xs font-medium text-[var(--text-secondary)] truncate">{w.name}</p>
                    </div>
                    <p className={`text-sm font-bold font-balance ${w.balance < 0 ? "text-[var(--negative)]" : "text-[var(--text-primary)]"}`}>
                      {fmt(w.balance)}
                    </p>
                    <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">{label}</p>
                  </div>
                ))}
              </div>
            )}

            {/* Nominal */}
            <CurrencyInput
              label="Nominal"
              value={amountDisplay}
              onChange={(raw, display) => { setAmountRaw(raw || "0"); setAmountDisplay(display) }}
              error={insufficientBalance ? `Saldo tidak cukup. Tersedia ${fmt(fromWallet!.balance)}` : undefined}
              disabled={isSaving}
            />

            {/* Tanggal */}
            <DateInput label="Tanggal" value={date} onChange={e => setDate(e.target.value)} disabled={isSaving} />

            {/* Catatan */}
            <GlassInput
              label="Catatan"
              type="text"
              placeholder="cth. Top up GoPay dari BCA"
              value={note}
              onChange={e => setNote(e.target.value)}
              maxLength={300}
              disabled={isSaving}
              hint="Opsional"
            />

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
              disabled={isSaving || insufficientBalance || !fromId || !toId || amount <= 0}
              loading={isSaving}>
              Transfer
            </GlassButton>
          </div>
        </form>
      </div>
    </div>
  )
}
