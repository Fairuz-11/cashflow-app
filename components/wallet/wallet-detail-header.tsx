"use client"

import { WalletIcon } from "@/components/wallet/wallet-icon"
import { WALLET_TYPE_LABELS } from "@/lib/wallet-config"
import { cn } from "@/lib/cn"
import type { WalletWithBalance } from "@/types/wallet"

interface WalletDetailHeaderProps {
  wallet:         WalletWithBalance
  onEdit:         () => void
  onTransfer:     () => void
  onExternalSend: () => void
  onAdjust:       () => void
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
  const accentColor = wallet.color ?? "var(--accent)"

  return (
    <div className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
      {/* Top accent bar using wallet color */}
      <div className="h-0.5 w-full" style={{ backgroundColor: accentColor }} />

      <div className="px-5 py-6 sm:px-6">
        {/* Icon + name + edit */}
        <div className="flex items-start gap-4">
          <WalletIcon icon={wallet.icon} color={wallet.color} size="lg" />

          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium text-[var(--text-tertiary)]">
              {WALLET_TYPE_LABELS[wallet.type]}
            </p>
            <h2 className="mt-0.5 text-xl font-bold text-[var(--text-primary)] sm:text-2xl truncate">
              {wallet.name}
            </h2>
          </div>

          <button
            onClick={onEdit}
            className="flex h-9 w-9 items-center justify-center rounded-[12px] text-[var(--text-tertiary)] hover:bg-[var(--glass-bg-strong)] hover:text-[var(--text-primary)] transition-all shrink-0 press-effect"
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
          <p className="text-xs font-medium text-[var(--text-tertiary)]">Saldo saat ini</p>
          <p className={cn(
            "mt-1 text-balance-lg break-long-content",
            isNegative ? "text-[var(--negative)]" : "text-[var(--text-primary)]"
          )}>
            {fmt(wallet.balance)}
          </p>
          {wallet.transactionCount > 0 && (
            <p className="mt-1 text-xs text-[var(--text-tertiary)]">
              {wallet.transactionCount} transaksi tercatat
            </p>
          )}
        </div>

        {/* Quick actions */}
        <div className="mt-5 grid grid-cols-3 gap-2">
          {[
            { label: "Transfer", onClick: onTransfer, path: "M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" },
            { label: "Kirim",    onClick: onExternalSend, path: "M17 8l4 4m0 0l-4 4m4-4H3" },
            { label: "Sesuaikan", onClick: onAdjust, path: "M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" },
          ].map(action => (
            <button
              key={action.label}
              onClick={action.onClick}
              className="flex flex-col items-center gap-1.5 rounded-[14px] border border-[var(--border)] bg-[var(--glass-bg-subtle)] px-3 py-3 text-center hover:bg-[var(--glass-bg)] hover:border-[var(--border-strong)] transition-all press-effect"
            >
              <div
                className="flex h-8 w-8 items-center justify-center rounded-[10px]"
                style={{ background: `${accentColor}20` }}
              >
                <svg className="h-4 w-4" fill="none" stroke={accentColor} viewBox="0 0 24 24" strokeWidth={1.8}>
                  <path strokeLinecap="round" strokeLinejoin="round" d={action.path} />
                </svg>
              </div>
              <span className="text-xs font-medium text-[var(--text-secondary)]">{action.label}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
