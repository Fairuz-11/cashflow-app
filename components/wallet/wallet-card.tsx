"use client"

import { useState } from "react"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { archiveWallet } from "@/lib/actions/wallet"
import { WALLET_TYPE_LABELS } from "@/lib/wallet-config"
import type { WalletWithBalance } from "@/types/wallet"

interface WalletCardProps {
  wallet:    WalletWithBalance
  onEdit:    (w: WalletWithBalance) => void
  onRefresh: () => void
  onClick:   (w: WalletWithBalance) => void
}

function fmtBalance(n: number) {
  if (Math.abs(n) >= 1_000_000)
    return "Rp\u00a0" + (n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (Math.abs(n) >= 1_000)
    return "Rp\u00a0" + (n / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}

export function WalletCard({ wallet, onEdit, onRefresh, onClick }: WalletCardProps) {
  const [showMenu,     setShowMenu]     = useState(false)
  const [archiving,    setArchiving]    = useState(false)
  const [confirmArchive, setConfirmArchive] = useState(false)

  const handleArchive = async () => {
    setArchiving(true)
    const result = await archiveWallet(wallet.id)
    if (result.success) onRefresh()
    setArchiving(false)
    setConfirmArchive(false)
  }

  const isNegative = wallet.balance < 0

  return (
    <>
      <div
        className="relative flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 hover:border-slate-300 transition-all cursor-pointer"
        style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.05)" }}
        onClick={() => onClick(wallet)}
      >
        {/* Left accent line */}
        <div
          className="absolute left-0 top-3 bottom-3 w-0.5 rounded-full"
          style={{ backgroundColor: wallet.color ?? "#64748b" }}
        />

        {/* Icon */}
        <WalletIcon icon={wallet.icon} color={wallet.color} size="md" />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-900 truncate">{wallet.name}</p>
          <p className="text-xs text-slate-400 mt-0.5">
            {WALLET_TYPE_LABELS[wallet.type]}
            {wallet.transactionCount > 0 && (
              <> · {wallet.transactionCount} transaksi</>
            )}
          </p>
        </div>

        {/* Balance */}
        <div className="text-right shrink-0">
          <p className={`text-base font-bold tracking-tight ${
            isNegative ? "text-red-600" : "text-slate-900"
          }`}>
            {fmtBalance(wallet.balance)}
          </p>
        </div>

        {/* Menu button */}
        <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => setShowMenu(v => !v)}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          >
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
              <circle cx="12" cy="5"  r="1.5" />
              <circle cx="12" cy="12" r="1.5" />
              <circle cx="12" cy="19" r="1.5" />
            </svg>
          </button>

          {showMenu && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setShowMenu(false)} />
              <div className="absolute right-0 top-8 z-20 w-40 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
                <button
                  onClick={() => { setShowMenu(false); onEdit(wallet) }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Edit Wallet
                </button>
                <div className="h-px bg-slate-100" />
                <button
                  onClick={() => { setShowMenu(false); setConfirmArchive(true) }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-slate-500 hover:bg-slate-50 transition-colors"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                  Arsipkan
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Archive confirm */}
      {confirmArchive && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setConfirmArchive(false)} />
          <div className="relative w-full bg-white rounded-t-2xl sm:rounded-2xl sm:max-w-xs px-5 py-6">
            <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />
            <p className="text-sm font-semibold text-slate-900 mb-1">Arsipkan wallet?</p>
            <p className="text-xs text-slate-400 mb-4">
              Wallet akan disembunyikan dari daftar aktif. Semua transaksi tetap tersimpan.
            </p>
            <div className="rounded-xl bg-slate-50 border border-slate-100 px-4 py-3 mb-4 flex items-center gap-3">
              <WalletIcon icon={wallet.icon} color={wallet.color} size="sm" />
              <p className="text-sm font-medium text-slate-700">{wallet.name}</p>
            </div>
            <div className="flex gap-2">
              <button onClick={() => setConfirmArchive(false)}
                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                Batal
              </button>
              <button onClick={handleArchive} disabled={archiving}
                className="flex-1 rounded-xl bg-slate-700 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
                {archiving
                  ? <><div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />Mengarsipkan...</>
                  : "Arsipkan"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
