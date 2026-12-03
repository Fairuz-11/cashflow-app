"use client"

import { useEffect, useState, useCallback, use } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { ReconciliationModal } from "@/components/wallet/reconciliation-modal"
import { AdjustmentHistory } from "@/components/wallet/adjustment-history"
import type { WalletWithBalance, BalanceAdjustmentData } from "@/types/wallet"

export default function ReconcilePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id }                                    = use(params)
  const router                                    = useRouter()
  const [wallet,       setWallet]                 = useState<WalletWithBalance | null>(null)
  const [adjustments,  setAdjustments]            = useState<BalanceAdjustmentData[]>([])
  const [isLoading,    setIsLoading]              = useState(true)
  const [adjLoading,   setAdjLoading]             = useState(true)
  const [userName,     setUserName]               = useState<string | null>(null)
  const [showModal,    setShowModal]              = useState(false)

  const loadWallet = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/wallet/${id}?t=${Date.now()}`)
      if (!res.ok) { router.push("/wallet"); return }
      setWallet(await res.json())
    } catch {}
    finally { setIsLoading(false) }
  }, [id, router])

  const loadAdjustments = useCallback(async () => {
    setAdjLoading(true)
    try {
      const res = await fetch(`/api/wallet/adjustment?walletId=${id}&limit=50&t=${Date.now()}`)
      if (res.ok) setAdjustments(await res.json())
    } catch {}
    finally { setAdjLoading(false) }
  }, [id])

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch("/api/user")
        if (res.ok) setUserName((await res.json()).name)
      } catch {}
    }
    void loadUser()
    void loadWallet()
    void loadAdjustments()
  }, [loadWallet, loadAdjustments])

  const handleRefresh = () => {
    void loadWallet()
    void loadAdjustments()
  }

  function fmt(n: number) {
    return new Intl.NumberFormat("id-ID", {
      style: "currency", currency: "IDR", minimumFractionDigits: 0,
    }).format(n)
  }

  return (
    <DashboardLayout userName={userName}>
      <div className="mx-auto max-w-2xl space-y-5 pb-24 lg:max-w-2xl lg:pb-8">

        {/* Back */}
        <button
          onClick={() => router.push(`/wallet/${id}`)}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Kembali ke Detail Wallet
        </button>

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Rekonsiliasi
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900 sm:text-2xl">
              Penyesuaian Saldo
            </h1>
          </div>
          <button
            onClick={() => setShowModal(true)}
            disabled={isLoading || !wallet}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-40"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Sesuaikan
          </button>
        </div>

        {/* Current balance card */}
        {isLoading ? (
          <div className="h-32 rounded-2xl bg-slate-200 animate-pulse" />
        ) : wallet && (
          <div
            className="rounded-2xl border border-slate-200 bg-white px-5 py-5 sm:px-6"
            style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}
          >
            <div className="flex items-center gap-4">
              <WalletIcon icon={wallet.icon} color={wallet.color} size="md" />
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-400">Saldo di aplikasi</p>
                <p className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                  {fmt(wallet.balance)}
                </p>
                <p className="mt-0.5 text-xs text-slate-400 truncate">{wallet.name}</p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-xs text-slate-400">Penyesuaian</p>
                <p className="mt-1 text-lg font-bold text-slate-700">{adjustments.length}x</p>
              </div>
            </div>

            {/* Panduan singkat */}
            <div className="mt-4 rounded-xl bg-slate-50 border border-slate-100 px-4 py-3">
              <p className="text-xs font-semibold text-slate-600 mb-1.5">Cara menggunakan</p>
              <ol className="space-y-1">
                {[
                  "Buka aplikasi bank atau e-wallet kamu",
                  "Cek saldo aktual yang tertera",
                  "Masukkan saldo tersebut dan berikan alasan",
                  "Sistem akan menghitung selisih otomatis",
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-slate-500">
                    <span className="shrink-0 font-semibold text-slate-400">{i + 1}.</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {/* Adjustment history */}
        <div
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}
        >
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5 sm:px-6">
            <p className="text-sm font-semibold text-slate-800">Riwayat Penyesuaian</p>
            <span className="text-[11px] text-slate-400">{adjustments.length} catatan</span>
          </div>

          <AdjustmentHistory adjustments={adjustments} isLoading={adjLoading} />
        </div>
      </div>

      {/* Modal */}
      {showModal && wallet && (
        <ReconciliationModal
          defaultWalletId={id}
          onClose={() => setShowModal(false)}
          onSuccess={handleRefresh}
        />
      )}
    </DashboardLayout>
  )
}
