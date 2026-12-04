"use client"

import { useEffect, useState, useCallback, use } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { ReconciliationModal } from "@/components/wallet/reconciliation-modal"
import { AdjustmentHistory } from "@/components/wallet/adjustment-history"
import { BackButton, PageHeader } from "@/components/ui/page-header"
import { GlassButton } from "@/components/ui/glass-button"
import type { WalletWithBalance, BalanceAdjustmentData } from "@/types/wallet"

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(n)
}

export default function ReconcilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id }                              = use(params)
  const router                              = useRouter()
  const [wallet,      setWallet]            = useState<WalletWithBalance | null>(null)
  const [adjustments, setAdjustments]       = useState<BalanceAdjustmentData[]>([])
  const [isLoading,   setIsLoading]         = useState(true)
  const [adjLoading,  setAdjLoading]        = useState(true)
  const [userName,    setUserName]          = useState<string | null>(null)
  const [showModal,   setShowModal]         = useState(false)

  const loadWallet = useCallback(async () => {
    setIsLoading(true)
    try {
      const r = await fetch(`/api/wallet/${id}?t=${Date.now()}`)
      if (!r.ok) { router.push("/wallet"); return }
      setWallet(await r.json())
    } catch {}
    finally { setIsLoading(false) }
  }, [id, router])

  const loadAdjustments = useCallback(async () => {
    setAdjLoading(true)
    try {
      const r = await fetch(`/api/wallet/adjustment?walletId=${id}&limit=50&t=${Date.now()}`)
      if (r.ok) setAdjustments(await r.json())
    } catch {}
    finally { setAdjLoading(false) }
  }, [id])

  useEffect(() => {
    void (async () => {
      try { const r = await fetch("/api/user"); if (r.ok) setUserName((await r.json()).name) } catch {}
    })()
    void loadWallet()
    void loadAdjustments()
  }, [loadWallet, loadAdjustments])

  const refresh = () => { void loadWallet(); void loadAdjustments() }

  return (
    <DashboardLayout userName={userName}>
      <div className="mx-auto max-w-2xl space-y-5 pb-2 stagger-children animate-slide-up lg:max-w-2xl">

        {/* Back */}
        <BackButton label="Detail Wallet" onClick={() => router.push(`/wallet/${id}`)} />

        {/* Header */}
        <PageHeader
          eyebrow="Rekonsiliasi"
          title="Penyesuaian Saldo"
          action={
            <GlassButton
              variant="primary"
              size="sm"
              disabled={isLoading || !wallet}
              onClick={() => setShowModal(true)}
              leftIcon={
                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                </svg>
              }
            >
              Sesuaikan
            </GlassButton>
          }
        />

        {/* Wallet balance card */}
        {isLoading ? (
          <div className="h-32 rounded-[24px] animate-pulse" style={{ background: "var(--glass-bg)" }} />
        ) : wallet && (
          <div className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
            <div className="px-5 py-5 sm:px-6">
              <div className="flex items-center gap-4">
                <WalletIcon icon={wallet.icon} color={wallet.color} size="md" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[var(--text-tertiary)]">Saldo di aplikasi</p>
                  <p className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl font-balance">
                    {fmt(wallet.balance)}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-tertiary)] truncate">{wallet.name}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs text-[var(--text-tertiary)]">Penyesuaian</p>
                  <p className="mt-1 text-lg font-bold text-[var(--text-primary)]">{adjustments.length}×</p>
                </div>
              </div>

              {/* Panduan */}
              <div className="mt-4 rounded-[14px] px-4 py-3.5 space-y-2"
                style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">Cara menggunakan</p>
                <ol className="space-y-1">
                  {[
                    "Buka aplikasi bank atau e-wallet kamu",
                    "Cek saldo aktual yang tertera",
                    "Masukkan saldo tersebut dan berikan alasan",
                    "Sistem menghitung selisih otomatis",
                  ].map((step, i) => (
                    <li key={i} className="flex items-start gap-2 text-xs text-[var(--text-tertiary)]">
                      <span className="shrink-0 font-semibold text-[var(--text-tertiary)]">{i + 1}.</span>
                      {step}
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </div>
        )}

        {/* History */}
        <div className="glass-card overflow-hidden rounded-[24px]">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5 sm:px-6">
            <p className="text-sm font-semibold text-[var(--text-primary)]">Riwayat Penyesuaian</p>
            <span className="text-[11px] text-[var(--text-tertiary)]">{adjustments.length} catatan</span>
          </div>
          <AdjustmentHistory adjustments={adjustments} isLoading={adjLoading} />
        </div>
      </div>

      {showModal && wallet && (
        <ReconciliationModal
          defaultWalletId={id}
          onClose={() => setShowModal(false)}
          onSuccess={refresh}
        />
      )}
    </DashboardLayout>
  )
}
