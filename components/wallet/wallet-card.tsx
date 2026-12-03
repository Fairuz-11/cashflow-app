"use client"

import { useState } from "react"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { archiveWallet } from "@/lib/actions/wallet"
import { WALLET_TYPE_LABELS } from "@/lib/wallet-config"
import { GlassModal } from "@/components/ui/glass-modal"
import { GlassButton } from "@/components/ui/glass-button"
import { cn } from "@/lib/cn"
import type { WalletWithBalance } from "@/types/wallet"

interface WalletCardProps {
  wallet:    WalletWithBalance
  onEdit:    (w: WalletWithBalance) => void
  onRefresh: () => void
  onClick:   (w: WalletWithBalance) => void
}

function fmtBalance(n: number) {
  const abs = Math.abs(n)
  if (abs >= 1_000_000_000) return "Rp\u00a0" + (n / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0M"
  if (abs >= 1_000_000)     return "Rp\u00a0" + (abs / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (abs >= 1_000)         return "Rp\u00a0" + (abs / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}

export function WalletCard({ wallet, onEdit, onRefresh, onClick }: WalletCardProps) {
  const [showMenu,     setShowMenu]     = useState(false)
  const [showArchive,  setShowArchive]  = useState(false)
  const [archiving,    setArchiving]    = useState(false)

  const handleArchive = async () => {
    setArchiving(true)
    const result = await archiveWallet(wallet.id)
    if (result.success) onRefresh()
    setArchiving(false)
    setShowArchive(false)
  }

  const isNegative = wallet.balance < 0

  return (
    <>
      <div
        className={cn(
          "relative flex items-center gap-3.5 cursor-pointer",
          "glass-card rounded-[20px] px-4 py-4",
          "hover:border-[var(--border-strong)] transition-all duration-150",
          "press-effect"
        )}
        onClick={() => onClick(wallet)}
        role="button"
        tabIndex={0}
        onKeyDown={e => e.key === "Enter" && onClick(wallet)}
      >
        {/* Left accent strip */}
        <div
          className="absolute left-0 inset-y-3 w-[3px] rounded-full"
          style={{ backgroundColor: wallet.color ?? "var(--accent)" }}
        />

        {/* Icon */}
        <WalletIcon icon={wallet.icon} color={wallet.color} size="md" />

        {/* Info */}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
            {wallet.name}
          </p>
          <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">
            {WALLET_TYPE_LABELS[wallet.type]}
            {wallet.transactionCount > 0 && (
              <> · {wallet.transactionCount} transaksi</>
            )}
          </p>
        </div>

        {/* Balance */}
        <p className={cn(
          "text-sm font-bold tracking-tight font-balance shrink-0",
          isNegative ? "text-[var(--negative)]" : "text-[var(--text-primary)]"
        )}>
          {fmtBalance(wallet.balance)}
        </p>

        {/* Menu */}
        <div className="relative shrink-0" onClick={e => e.stopPropagation()}>
          <button
            onClick={() => setShowMenu(v => !v)}
            className="flex h-7 w-7 items-center justify-center rounded-[8px] text-[var(--text-tertiary)] hover:bg-[var(--glass-bg-strong)] hover:text-[var(--text-primary)] transition-colors"
            aria-label="Menu wallet"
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
              <div
                className="absolute right-0 top-9 z-20 w-44 overflow-hidden rounded-[14px] animate-scale-in"
                style={{
                  background: "var(--bg-elevated)",
                  border: "1px solid var(--border)",
                  boxShadow: "var(--shadow-float-value)",
                }}
              >
                <button
                  onClick={() => { setShowMenu(false); onEdit(wallet) }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--glass-bg)] hover:text-[var(--text-primary)] transition-colors"
                >
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                  </svg>
                  Edit Wallet
                </button>
                <div className="h-px mx-2 bg-[var(--border-subtle)]" />
                <button
                  onClick={() => { setShowMenu(false); setShowArchive(true) }}
                  className="flex w-full items-center gap-2.5 px-4 py-2.5 text-sm text-[var(--text-tertiary)] hover:bg-[var(--glass-bg)] hover:text-[var(--text-secondary)] transition-colors"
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

      {/* Archive confirm modal */}
      <GlassModal
        isOpen={showArchive}
        onClose={() => setShowArchive(false)}
        size="sm"
        footer={
          <div className="flex gap-2.5">
            <GlassButton variant="glass" size="md" fullWidth onClick={() => setShowArchive(false)} disabled={archiving}>
              Batal
            </GlassButton>
            <GlassButton variant="glass" size="md" fullWidth onClick={handleArchive} loading={archiving}>
              Arsipkan
            </GlassButton>
          </div>
        }
      >
        <div className="space-y-4 py-2">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[18px] bg-[var(--glass-bg-strong)]">
            <svg className="h-6 w-6 text-[var(--text-secondary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
            </svg>
          </div>
          <div className="text-center space-y-1">
            <p className="text-base font-bold text-[var(--text-primary)]">Arsipkan wallet?</p>
            <p className="text-sm text-[var(--text-tertiary)]">
              Wallet disembunyikan dari daftar aktif. Semua data tetap tersimpan.
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-[14px] bg-[var(--glass-bg-strong)] border border-[var(--border-subtle)] px-4 py-3">
            <WalletIcon icon={wallet.icon} color={wallet.color} size="sm" />
            <p className="text-sm font-semibold text-[var(--text-primary)]">{wallet.name}</p>
          </div>
        </div>
      </GlassModal>
    </>
  )
}
