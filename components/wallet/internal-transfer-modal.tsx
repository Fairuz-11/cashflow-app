"use client"

import { useEffect, useState } from "react"
import { createInternalTransfer } from "@/lib/actions/wallet"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { WALLET_TYPE_LABELS } from "@/lib/wallet-config"
import type { WalletWithBalance } from "@/types/wallet"

interface InternalTransferModalProps {
  /** Pre-select wallet asal (opsional) */
  defaultFromId?: string | null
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

export function InternalTransferModal({
  defaultFromId,
  onClose,
  onSuccess,
}: InternalTransferModalProps) {
  const [wallets,     setWallets]     = useState<WalletWithBalance[]>([])
  const [isLoading,   setIsLoading]   = useState(true)
  const [fromId,      setFromId]      = useState<string>(defaultFromId ?? "")
  const [toId,        setToId]        = useState<string>("")
  const [amountRaw,   setAmountRaw]   = useState("0")
  const [amountDisplay, setAmountDisplay] = useState("")
  const [note,        setNote]        = useState("")
  const [date,        setDate]        = useState(new Date().toISOString().split("T")[0])
  const [isSaving,    setIsSaving]    = useState(false)
  const [error,       setError]       = useState("")

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/wallet")
        if (res.ok) {
          const data: WalletWithBalance[] = await res.json()
          setWallets(data.filter(w => w.status === "active"))
          // Auto-select fromId jika hanya ada 1 wallet dan belum ada default
          if (!defaultFromId && data.length === 1) setFromId(data[0].id)
        }
      } catch {}
      finally { setIsLoading(false) }
    }
    void load()
  }, [defaultFromId])

  const fromWallet = wallets.find(w => w.id === fromId) ?? null
  const toWallet   = wallets.find(w => w.id === toId)   ?? null
  const amount     = Number(amountRaw) || 0

  const toOptions  = wallets.filter(w => w.id !== fromId)
  const fromOptions = wallets.filter(w => w.id !== toId)

  const insufficientBalance = fromWallet !== null && amount > fromWallet.balance

  const handleAmountInput = (val: string) => {
    const digits = val.replace(/\D/g, "")
    setAmountRaw(digits || "0")
    setAmountDisplay(fmtInput(val))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!fromId) { setError("Pilih wallet asal"); return }
    if (!toId)   { setError("Pilih wallet tujuan"); return }
    if (fromId === toId) { setError("Wallet asal dan tujuan harus berbeda"); return }
    if (amount <= 0)     { setError("Nominal harus lebih dari 0"); return }
    if (insufficientBalance) {
      setError(`Saldo tidak cukup. Tersedia: ${fmt(fromWallet!.balance)}`)
      return
    }

    setIsSaving(true)
    try {
      const result = await createInternalTransfer({
        fromWalletId: fromId,
        toWalletId:   toId,
        amount,
        note:         note.trim() || undefined,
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

      <div className="relative w-full bg-white rounded-t-3xl sm:rounded-2xl sm:max-w-sm overflow-hidden"
        style={{ boxShadow: "0 24px 64px -12px rgba(15,23,42,0.25)" }}>

        {/* Header dark */}
        <div className="relative overflow-hidden px-5 pt-5 pb-5"
          style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 100%)" }}>
          <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)" }}
            aria-hidden="true" />
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />

          <div className="relative flex items-start justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-300/70">
                Transfer Internal
              </p>
              <h2 className="mt-0.5 text-lg font-bold text-white">Pindah Saldo</h2>
              <p className="mt-0.5 text-xs text-white/40">Pindahkan saldo antar wallet kamu</p>
            </div>
            <button onClick={onClose}
              className="rounded-lg p-1.5 text-white/40 hover:text-white/70 hover:bg-white/10 transition-colors">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4">

          {/* From → To visual */}
          <div className="flex items-center gap-2">
            {/* From */}
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-slate-400 mb-1.5">Dari</p>
              <select
                value={fromId}
                onChange={e => { setFromId(e.target.value); if (e.target.value === toId) setToId("") }}
                disabled={isLoading || isSaving}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50"
              >
                <option value="">Pilih wallet</option>
                {fromOptions.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>

            {/* Arrow */}
            <div className="mt-5 flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 shrink-0">
              <svg className="h-4 w-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </div>

            {/* To */}
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-semibold text-slate-400 mb-1.5">Ke</p>
              <select
                value={toId}
                onChange={e => setToId(e.target.value)}
                disabled={isLoading || isSaving || !fromId}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50"
              >
                <option value="">Pilih wallet</option>
                {toOptions.map(w => (
                  <option key={w.id} value={w.id}>{w.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Wallet preview (saldo) */}
          {(fromWallet || toWallet) && (
            <div className="grid grid-cols-2 gap-2">
              {fromWallet && (
                <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2.5">
                  <div className="flex items-center gap-2 mb-1">
                    <WalletIcon icon={fromWallet.icon} color={fromWallet.color} size="sm" />
                    <p className="text-xs font-medium text-slate-600 truncate">{fromWallet.name}</p>
                  </div>
                  <p className={`text-sm font-bold ${fromWallet.balance < 0 ? "text-red-600" : "text-slate-900"}`}>
                    {fmt(fromWallet.balance)}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">saldo tersedia</p>
                </div>
              )}
              {toWallet && (
                <div className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2.5">
                  <div className="flex items-center gap-2 mb-1">
                    <WalletIcon icon={toWallet.icon} color={toWallet.color} size="sm" />
                    <p className="text-xs font-medium text-slate-600 truncate">{toWallet.name}</p>
                  </div>
                  <p className="text-sm font-bold text-slate-900">{fmt(toWallet.balance)}</p>
                  <p className="text-[10px] text-slate-400 mt-0.5">saldo saat ini</p>
                </div>
              )}
            </div>
          )}

          {/* Nominal */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-1.5">Nominal</p>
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
                Saldo tidak cukup. Tersedia {fmt(fromWallet!.balance)}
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

          {/* Catatan */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-1.5">
              Catatan <span className="text-slate-400 font-normal">(opsional)</span>
            </p>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder="cth. Top up GoPay dari BCA"
              maxLength={300}
              disabled={isSaving}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}
        </form>

        {/* Footer */}
        <div className="flex gap-2.5 border-t border-slate-100 px-5 py-4">
          <button type="button" onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            Batal
          </button>
          <button
            onClick={handleSubmit as unknown as React.MouseEventHandler}
            disabled={isSaving || insufficientBalance || !fromId || !toId || amount <= 0}
            className="flex-1 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                Mentransfer...
              </>
            ) : "Transfer"}
          </button>
        </div>
      </div>
    </div>
  )
}
