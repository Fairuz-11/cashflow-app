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
        <AdjustmentModal
          wallet={wallet}
          onClose={() => setShowAdjust(false)}
          onSuccess={handleRefresh}
        />
      )}
    </DashboardLayout>
  )
}

// ─── Inline Adjustment Modal (dipakai di halaman ini saja) ────────
// (Versi lengkap ada di Commit 8, ini preview fungsional)
import { createBalanceAdjustment } from "@/lib/actions/wallet"

function AdjustmentModal({
  wallet,
  onClose,
  onSuccess,
}: {
  wallet:    WalletWithBalance
  onClose:   () => void
  onSuccess: () => void
}) {
  const [actualRaw,  setActualRaw]  = useState("")
  const [actualDisp, setActualDisp] = useState("")
  const [reason,     setReason]     = useState("")
  const [date,       setDate]       = useState(new Date().toISOString().split("T")[0])
  const [isSaving,   setIsSaving]   = useState(false)
  const [error,      setError]      = useState("")

  const fmt = (n: number) =>
    new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)

  const handleInput = (val: string) => {
    const digits = val.replace(/\D/g, "")
    setActualRaw(digits || "0")
    setActualDisp(digits ? Number(digits).toLocaleString("id-ID") : "")
  }

  const actualBalance = Number(actualRaw) || 0
  const diff          = actualBalance - wallet.balance

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!reason.trim()) { setError("Alasan penyesuaian wajib diisi"); return }
    if (diff === 0)     { setError("Saldo sudah sama, tidak perlu penyesuaian"); return }

    setIsSaving(true)
    try {
      const result = await createBalanceAdjustment({
        walletId:       wallet.id,
        actualBalance,
        reason:         reason.trim(),
        adjustmentDate: new Date(date),
      })
      if (result.success) { onSuccess(); onClose() }
      else setError(result.error ?? "Terjadi kesalahan")
    } finally { setIsSaving(false) }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full bg-white rounded-t-3xl sm:rounded-2xl sm:max-w-sm overflow-hidden"
        style={{ boxShadow: "0 24px 64px -12px rgba(15,23,42,0.25)" }}>

        <div className="border-b border-slate-100 px-5 py-4">
          <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-slate-400">Penyesuaian saldo</p>
              <p className="text-sm font-semibold text-slate-900">{wallet.name}</p>
            </div>
            <button onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 transition-colors">
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="px-5 py-5 space-y-4">
          {/* Saldo di aplikasi */}
          <div className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 flex items-center justify-between">
            <p className="text-sm text-slate-500">Saldo di aplikasi</p>
            <p className="text-sm font-bold text-slate-900">{fmt(wallet.balance)}</p>
          </div>

          {/* Saldo sebenarnya */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-1.5">Saldo sebenarnya</p>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">Rp</span>
              <input
                type="text"
                inputMode="numeric"
                value={actualDisp}
                onChange={e => handleInput(e.target.value)}
                placeholder="0"
                disabled={isSaving}
                className="w-full rounded-xl border border-slate-200 pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
              />
            </div>
            {actualRaw && actualRaw !== "0" && diff !== 0 && (
              <p className={`mt-1.5 text-xs font-semibold ${diff > 0 ? "text-emerald-600" : "text-red-600"}`}>
                Selisih: {diff > 0 ? "+" : ""}
                {fmt(diff)}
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
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
            />
          </div>

          {/* Alasan */}
          <div>
            <p className="text-xs font-semibold text-slate-600 mb-1.5">
              Alasan <span className="text-red-500">*</span>
            </p>
            <textarea
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="cth. Koreksi saldo setelah cek mutasi bank"
              maxLength={300}
              rows={2}
              disabled={isSaving}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 resize-none focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
            />
          </div>

          {error && (
            <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
          )}
        </form>

        <div className="flex gap-2.5 border-t border-slate-100 px-5 py-4">
          <button type="button" onClick={onClose}
            className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
            Batal
          </button>
          <button
            onClick={handleSubmit as unknown as React.MouseEventHandler}
            disabled={isSaving || diff === 0 || !reason.trim()}
            className="flex-1 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors disabled:opacity-40 flex items-center justify-center gap-2"
          >
            {isSaving
              ? <><div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />Menyimpan...</>
              : "Sesuaikan"}
          </button>
        </div>
      </div>
    </div>
  )
}
