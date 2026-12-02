"use client"

import { useEffect, useState } from "react"
import { createExternalTransfer } from "@/lib/actions/wallet"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import type { WalletWithBalance } from "@/types/wallet"

interface ExternalTransferModalProps {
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

export function ExternalTransferModal({
  defaultWalletId,
  onClose,
  onSuccess,
}: ExternalTransferModalProps) {
  const [wallets,        setWallets]        = useState<WalletWithBalance[]>([])
  const [isLoading,      setIsLoading]      = useState(true)
  const [walletId,       setWalletId]       = useState<string>(defaultWalletId ?? "")
  const [amountRaw,      setAmountRaw]      = useState("0")
  const [amountDisplay,  setAmountDisplay]  = useState("")
  const [recipient,      setRecipient]      = useState("")
  const [note,           setNote]           = useState("")
  const [reference,      setReference]      = useState("")
  const [date,           setDate]           = useState(new Date().toISOString().split("T")[0])
  const [isSaving,       setIsSaving]       = useState(false)
  const [error,          setError]          = useState("")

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

  const handleAmountInput = (val: string) => {
    const digits = val.replace(/\D/g, "")
    setAmountRaw(digits || "0")
    setAmountDisplay(fmtInput(val))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!walletId)          { setError("Pilih wallet sumber"); return }
    if (!recipient.trim())  { setError("Penerima tidak boleh kosong"); return }
    if (amount <= 0)        { setError("Nominal harus lebih dari 0"); return }
    if (insufficientBalance) {
      setError(`Saldo tidak cukup. Tersedia: ${fmt(selectedWallet!.balance)}`)
      return
    }

    setIsSaving(true)
    try {
      const result = await createExternalTransfer({
        walletId,
        amount,
        recipient: recipient.trim(),
        note:      note.trim()      || undefined,
        reference: reference.trim() || undefined,
        transferDate: new Date(date),
      })

      if (result.success) { onSuccess(); onClose() }
      else setError(result.error ?? "Terjadi kesalahan")
    } finally {
      setIsSaving(false)
    }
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
                Transfer Keluar
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-white">Catat Transfer Eksternal</h2>
              <p className="mt-0.5 text-xs text-white/40">
                Kirim uang ke rekening di luar aplikasi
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

            {/* Wallet sumber */}
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">Wallet Sumber</p>
              {isLoading ? (
                <div className="h-11 rounded-xl border border-slate-200 bg-slate-50 animate-pulse" />
              ) : (
                <select
                  value={walletId}
                  onChange={e => setWalletId(e.target.value)}
                  disabled={isSaving}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50"
                >
                  <option value="">Pilih wallet</option>
                  {wallets.map(w => (
                    <option key={w.id} value={w.id}>
                      {w.name} — {fmt(w.balance)}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Preview saldo wallet */}
            {selectedWallet && (
              <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
                <WalletIcon icon={selectedWallet.icon} color={selectedWallet.color} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800 truncate">{selectedWallet.name}</p>
                  <p className="text-xs text-slate-400">Saldo tersedia</p>
                </div>
                <p className={`text-sm font-bold shrink-0 ${selectedWallet.balance < 0 ? "text-red-600" : "text-slate-900"}`}>
                  {fmt(selectedWallet.balance)}
                </p>
              </div>
            )}

            {/* Penerima */}
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">
                Penerima <span className="text-red-500">*</span>
              </p>
              <input
                type="text"
                value={recipient}
                onChange={e => setRecipient(e.target.value)}
                placeholder="cth. Budi Santoso / 089123456789"
                maxLength={100}
                disabled={isSaving}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50"
              />
            </div>

            {/* Nominal */}
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">
                Nominal <span className="text-red-500">*</span>
              </p>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">Rp</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={amountDisplay}
                  onChange={e => handleAmountInput(e.target.value)}
                  placeholder="0"
                  disabled={isSaving}
                  className={`w-full rounded-xl border pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50 ${
                    insufficientBalance
                      ? "border-red-300 focus:border-red-400 bg-red-50"
                      : "border-slate-200 focus:border-slate-400 bg-white"
                  }`}
                />
              </div>
              {insufficientBalance && (
                <p className="mt-1 text-xs text-red-600">
                  Saldo tidak cukup. Tersedia {fmt(selectedWallet!.balance)}
                </p>
              )}
            </div>

            {/* Tanggal */}
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">Tanggal</p>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                disabled={isSaving}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50"
              />
            </div>

            {/* Nomor referensi (opsional) */}
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">
                Nomor Referensi <span className="text-slate-400 font-normal">(opsional)</span>
              </p>
              <input
                type="text"
                value={reference}
                onChange={e => setReference(e.target.value)}
                placeholder="cth. TRF20250101001"
                maxLength={100}
                disabled={isSaving}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50"
              />
            </div>

            {/* Catatan (opsional) */}
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">
                Catatan <span className="text-slate-400 font-normal">(opsional)</span>
              </p>
              <textarea
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder="cth. Bayar cicilan motor"
                maxLength={300}
                rows={2}
                disabled={isSaving}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 resize-none focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50"
              />
            </div>

            {/* Info disclaimer */}
            <div className="flex items-start gap-2.5 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
              <svg className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <p className="text-xs text-slate-500 leading-relaxed">
                Ini adalah pencatatan manual. Aplikasi tidak benar-benar mengirim uang. Saldo wallet sumber akan berkurang sesuai nominal yang dimasukkan.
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
              disabled={isSaving || insufficientBalance || !walletId || !recipient.trim() || amount <= 0}
              className="flex-1 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
            >
              {isSaving ? (
                <>
                  <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Menyimpan...
                </>
              ) : "Catat Transfer"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
