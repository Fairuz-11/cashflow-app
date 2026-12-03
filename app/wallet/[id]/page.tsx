"use client"

import { useEffect, useState, useCallback, use } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { WalletDetailHeader } from "@/components/wallet/wallet-detail-header"
import { ActivityFilter } from "@/components/wallet/activity-filter"
import { TransferList } from "@/components/wallet/transfer-list"
import { WalletFormModal } from "@/components/wallet/wallet-form-modal"
import { InternalTransferModal } from "@/components/wallet/internal-transfer-modal"
import { ExternalTransferModal } from "@/components/wallet/external-transfer-modal"
import { ReconciliationModal } from "@/components/wallet/reconciliation-modal"
import type { WalletWithBalance, WalletActivity, WalletActivityType } from "@/types/wallet"

type FilterValue = WalletActivityType | "all"

export default function WalletDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id }                                    = use(params)
  const router                                    = useRouter()
  const [wallet,       setWallet]                 = useState<WalletWithBalance | null>(null)
  const [activities,   setActivities]             = useState<WalletActivity[]>([])
  const [isLoading,    setIsLoading]              = useState(true)
  const [actLoading,   setActLoading]             = useState(true)
  const [userName,     setUserName]               = useState<string | null>(null)
  const [filter,       setFilter]                 = useState<FilterValue>("all")
  const [showEdit,     setShowEdit]               = useState(false)
  const [showTransfer, setShowTransfer]           = useState(false)
  const [showExternal, setShowExternal]           = useState(false)
  const [showAdjust,   setShowAdjust]             = useState(false)

  const loadWallet = useCallback(async () => {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/wallet/${id}?t=${Date.now()}`)
      if (!res.ok) { router.push("/wallet"); return }
      setWallet(await res.json())
    } catch {}
    finally { setIsLoading(false) }
  }, [id, router])

  const loadActivities = useCallback(async () => {
    setActLoading(true)
    try {
      const res = await fetch(`/api/wallet/${id}/activity?limit=100&t=${Date.now()}`)
      if (res.ok) setActivities(await res.json())
    } catch {}
    finally { setActLoading(false) }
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
    void loadActivities()
  }, [loadWallet, loadActivities])

  const handleRefresh = () => { void loadWallet(); void loadActivities() }

  // Filter activities by type
  const filtered = filter === "all"
    ? activities
    : activities.filter(a => a.type === filter)

  return (
    <DashboardLayout userName={userName}>
      <div className="mx-auto max-w-2xl space-y-5 pb-24 lg:max-w-2xl lg:pb-8">

        {/* Back button */}
        <button
          onClick={() => router.push("/wallet")}
          className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-800 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Dompet Saya
        </button>

        {/* Wallet header */}
        {isLoading ? (
          <div className="h-64 rounded-2xl bg-slate-200 animate-pulse" />
        ) : wallet ? (
          <WalletDetailHeader
            wallet={wallet}
            onEdit={() => setShowEdit(true)}
            onTransfer={() => setShowTransfer(true)}
            onExternalSend={() => setShowExternal(true)}
            onAdjust={() => setShowAdjust(true)}
          />
        ) : null}

        {/* Activity list */}
        <div
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white"
          style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}
        >
          {/* List header */}
          <div className="border-b border-slate-100 px-5 py-4 sm:px-6 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-slate-800">Riwayat Aktivitas</p>
              <span className="text-[11px] text-slate-400">
                {filtered.length} aktivitas
              </span>
            </div>
            <ActivityFilter value={filter} onChange={setFilter} />
          </div>

          {/* Activities */}
          <TransferList activities={filtered} isLoading={actLoading} />
        </div>
      </div>

      {/* Modals */}
      {showEdit && wallet && (
        <WalletFormModal
          wallet={wallet}
          onClose={() => setShowEdit(false)}
          onSuccess={handleRefresh}
        />
      )}

      {showTransfer && (
        <InternalTransferModal
          defaultFromId={id}
          onClose={() => setShowTransfer(false)}
          onSuccess={handleRefresh}
        />
      )}

      {showExternal && (
        <ExternalTransferModal
          defaultWalletId={id}
          onClose={() => setShowExternal(false)}
          onSuccess={handleRefresh}
        />
      )}

      {showAdjust && wallet && (
        <ReconciliationModal
          defaultWalletId={id}
          onClose={() => setShowAdjust(false)}
          onSuccess={handleRefresh}
        />
      )}
    </DashboardLayout>
  )
}
