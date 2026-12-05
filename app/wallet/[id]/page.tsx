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
import { BackButton } from "@/components/ui/page-header"
import { FilterChips } from "@/components/ui/filter-chips"
import type { WalletWithBalance, WalletActivity, WalletActivityType } from "@/types/wallet"

type FilterValue = WalletActivityType | "all"

const ACTIVITY_FILTERS: { value: FilterValue; label: string }[] = [
  { value: "all",               label: "Semua"       },
  { value: "income",            label: "Pemasukan"   },
  { value: "expense",           label: "Pengeluaran" },
  { value: "transfer_in",       label: "Masuk"       },
  { value: "transfer_out",      label: "Keluar"      },
  { value: "external_transfer", label: "Kirim"       },
  { value: "adjustment",        label: "Penyesuaian" },
]

export default function WalletDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id }                            = use(params)
  const router                            = useRouter()
  const [wallet,       setWallet]         = useState<WalletWithBalance | null>(null)
  const [activities,   setActivities]     = useState<WalletActivity[]>([])
  const [isLoading,    setIsLoading]      = useState(true)
  const [actLoading,   setActLoading]     = useState(true)
  const [userName,     setUserName]       = useState<string | null>(null)
  const [filter,       setFilter]         = useState<FilterValue>("all")
  const [showEdit,     setShowEdit]       = useState(false)
  const [showTransfer, setShowTransfer]   = useState(false)
  const [showExternal, setShowExternal]   = useState(false)
  const [showAdjust,   setShowAdjust]     = useState(false)

  const loadWallet = useCallback(async () => {
    setIsLoading(true)
    try {
      const r = await fetch(`/api/wallet/${id}?t=${Date.now()}`)
      if (!r.ok) { router.push("/wallet"); return }
      setWallet(await r.json())
    } catch {}
    finally { setIsLoading(false) }
  }, [id, router])

  const loadActivities = useCallback(async () => {
    setActLoading(true)
    try {
      const r = await fetch(`/api/wallet/${id}/activity?limit=100&t=${Date.now()}`)
      if (r.ok) setActivities(await r.json())
    } catch {}
    finally { setActLoading(false) }
  }, [id])

  useEffect(() => {
    void (async () => {
      try { const r = await fetch("/api/user"); if (r.ok) setUserName((await r.json()).name) } catch {}
    })()
    void loadWallet()
    void loadActivities()
  }, [loadWallet, loadActivities])

  const refresh = () => { void loadWallet(); void loadActivities() }

  const filtered = filter === "all" ? activities : activities.filter(a => a.type === filter)

  return (
    <DashboardLayout userName={userName}>
      <div className="mx-auto max-w-2xl space-y-5 pb-2 stagger-children animate-slide-up lg:max-w-2xl">

        {/* Back */}
        <BackButton label="Dompet Saya" onClick={() => router.push("/wallet")} />

        {/* Detail header */}
        {isLoading ? (
          <div className="h-64 rounded-[24px] animate-pulse" style={{ background: "var(--glass-bg)" }} />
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
        <div className="glass-card overflow-hidden rounded-[24px]">
          {/* Header */}
          <div className="border-b border-[var(--border-subtle)] px-5 py-4 sm:px-6 space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-[var(--text-primary)]">Riwayat Aktivitas</p>
              <span className="text-[11px] text-[var(--text-tertiary)]">{filtered.length} aktivitas</span>
            </div>
            <FilterChips chips={ACTIVITY_FILTERS} value={filter} onChange={setFilter} />
          </div>

          <TransferList activities={filtered} isLoading={actLoading} onRefresh={refresh} />
        </div>
      </div>

      {/* Modals */}
      {showEdit && wallet && (
        <WalletFormModal wallet={wallet} onClose={() => setShowEdit(false)} onSuccess={refresh} />
      )}
      {showTransfer && (
        <InternalTransferModal defaultFromId={id} onClose={() => setShowTransfer(false)} onSuccess={refresh} />
      )}
      {showExternal && (
        <ExternalTransferModal defaultWalletId={id} onClose={() => setShowExternal(false)} onSuccess={refresh} />
      )}
      {showAdjust && (
        <ReconciliationModal defaultWalletId={id} onClose={() => setShowAdjust(false)} onSuccess={refresh} />
      )}
    </DashboardLayout>
  )
}
