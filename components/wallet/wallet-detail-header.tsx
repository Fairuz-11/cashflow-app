"use client"

import { WalletIcon } from "@/components/wallet/wallet-icon"
import { WALLET_TYPE_LABELS } from "@/lib/wallet-config"
import type { WalletWithBalance } from "@/types/wallet"

interface WalletDetailHeaderProps {
  wallet:          WalletWithBalance
  onEdit:          () => void
  onTransfer:      () => void
  onExternalSend:  () => void
  onAdjust:        () => void
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(n)
}

export function WalletDetailHeader({
  wallet,
  onEdit,
  onTransfer,
  onExternalSend,
  onAdjust,
}: WalletDetailHeaderProps) {
  const isNegative = wallet.balance < 0

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white"
      style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}
    >
      {/* Accent bar — warna wallet */}
      <div
        className="absolute inset-x-0 top-0 h-0.5 rounded-t-2xl"
        style={{ backgroundColor: wallet.color ?? "#64748b" }}
      />

      <div className="px-5 py-6 sm:px-6">
        {/* Top row: icon + info + edit */}
        <div className="flex items-start gap-4">
          <WalletIcon icon={wallet.icon} color={wallet.color} size="lg" />

          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-slate-400">
              {WALLET_TYPE_LABELS[wallet.type]}
            </p>
            <h2 className="mt-0.5 text-xl font-bold text-slate-900 truncate">
              {wallet.name}
            </h2>
          </div>

          <button
            onClick={onEdit}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors shrink-0"
            aria-label="Edit wallet"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
            </svg>
          </button>
        </div>

        {/* Balance */}
        <div className="mt-5">
          <p className="text-xs font-medium text-slate-400">Saldo saat ini</p>
          <p className={`mt-1 text-3xl font-bold tracking-tight sm:text-4xl ${
            isNegative ? "text-red-600" : "text-slate-900"
          }`}>
            {fmt(wallet.balance)}
          </p>
          {wallet.transactionCount > 0 && (
            <p className="mt-1 text-xs text-slate-400">
              {wallet.transactionCount} transaksi tercatat
            </p>
          )}
        </div>

        {/* Quick actions */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          <button
            onClick={onTransfer}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-3 text-center hover:border-slate-300 hover:bg-slate-50 transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100">
              <svg className="h-4 w-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
            </div>
            <span className="text-xs font-medium text-slate-600">Transfer</span>
          </button>

          <button
            onClick={onExternalSend}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-3 text-center hover:border-slate-300 hover:bg-slate-50 transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100">
              <svg className="h-4 w-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </div>
            <span className="text-xs font-medium text-slate-600">Kirim</span>
          </button>

          <button
            onClick={onAdjust}
            className="flex flex-col items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-3 text-center hover:border-slate-300 hover:bg-slate-50 transition-colors"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-100">
              <svg className="h-4 w-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
            </div>
            <span className="text-xs font-medium text-slate-600">Sesuaikan</span>
          </button>
        </div>
      </div>
    </div>
  )
}
