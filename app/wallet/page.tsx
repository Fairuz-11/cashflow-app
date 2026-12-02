"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { WalletCard } from "@/components/wallet/wallet-card"
import { WalletFormModal } from "@/components/wallet/wallet-form-modal"
import { InternalTransferModal } from "@/components/wallet/internal-transfer-modal"
import { ExternalTransferModal } from "@/components/wallet/external-transfer-modal"
import { restoreWallet } from "@/lib/actions/wallet"
import type { WalletWithBalance, WalletData } from "@/types/wallet"

function fmtTotal(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(n)
}

export default function WalletPage() {
  const router                                  = useRouter()
  const [wallets,     setWallets]               = useState<WalletWithBalance[]>([])
  const [archived,    setArchived]              = useState<WalletWithBalance[]>([])
  const [isLoading,   setIsLoading]             = useState(true)
  const [userName,    setUserName]              = useState<string | null>(null)
  const [showCreate,   setShowCreate]            = useState(false)
  const [editTarget,   setEditTarget]            = useState<WalletData | null>(null)
  const [showTransfer, setShowTransfer]          = useState(false)
  const [showExternal, setShowExternal]          = useState(false)
  const [showArchived, setShowArchived]          = useState(false)
  const [restoringId,  setRestoringId]           = useState<string | null>(null)

  const load = useCallback(async () => {
    setIsLoading(true)
    try {
      const [userRes, walletRes] = await Promise.all([
        fetch("/api/user"),
        fetch(`/api/wallet?t=${Date.now()}`),
      ])
      if (userRes.ok)   setUserName((await userRes.json()).name)
      if (walletRes.ok) {
        const all: WalletWithBalance[] = await walletRes.json()
        setWallets(all.filter(w => w.status === "active"))
        setArchived(all.filter(w => w.status === "archived"))
      }
    } catch {}
    finally { setIsLoading(false) }
  }, [])

  // Also fetch archived (separate request since /api/wallet only returns active)
  const loadArchived = useCallback(async () => {
    try {
      const res = await fetch(`/api/wallet/archived?t=${Date.now()}`)
      if (res.ok) setArchived(await res.json())
    } catch {}
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const handleRestore = async (id: string) => {
    setRestoringId(id)
    const result = await restoreWallet(id)
    if (result.success) await load()
    setRestoringId(null)
  }

  const totalBalance = wallets.reduce((s, w) => s + w.balance, 0)

  return (
    <DashboardLayout userName={userName}>
      <div className="mx-auto max-w-2xl space-y-5 pb-24 lg:max-w-none lg:pb-8">

        {/* ── Header ── */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Keuangan</p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900 sm:text-2xl">Dompet Saya</h1>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800 active:scale-95 transition-all"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            Tambah
          </button>
          {wallets.length >= 2 && (
            <button
              onClick={() => setShowTransfer(true)}
              className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-95 transition-all"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
              Transfer
            </button>
          )}
          {wallets.length >= 1 && (
            <button
              onClick={() => setShowExternal(true)}
              className="flex shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 active:scale-95 transition-all"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
              Kirim
            </button>
          )}
        </div>
        {/* ── Total saldo ── */}
        {!isLoading && wallets.length > 0 && (
          <div
            className="rounded-2xl border border-slate-200 bg-white px-6 py-5"
            style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-slate-400">Total semua wallet</p>
                <p className="mt-1.5 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                  {fmtTotal(totalBalance)}
                </p>
                <p className="mt-1 text-xs text-slate-400">{wallets.length} wallet aktif</p>
              </div>
              <div className="flex -space-x-2 shrink-0">
                {wallets.slice(0, 4).map(w => (
                  <div
                    key={w.id}
                    className="h-8 w-8 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-bold"
                    style={{ backgroundColor: w.color ?? "#64748b" }}
                    title={w.name}
                  >
                    {w.name.charAt(0).toUpperCase()}
                  </div>
                ))}
                {wallets.length > 4 && (
                  <div className="h-8 w-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-slate-600 text-xs font-bold">
                    +{wallets.length - 4}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── Wallet list ── */}
        <div className="space-y-3">
          {isLoading ? (
            [1, 2, 3].map(i => (
              <div key={i} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />
            ))
          ) : wallets.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-50">
                <svg className="h-6 w-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
              </div>
              <p className="text-sm font-medium text-slate-500">Belum ada wallet</p>
              <p className="mt-1 text-xs text-slate-400">Tambahkan wallet pertama untuk mulai melacak saldo</p>
              <button
                onClick={() => setShowCreate(true)}
                className="mt-4 rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 transition-colors"
              >
                Tambah Wallet
              </button>
            </div>
          ) : (
            wallets.map(w => (
              <WalletCard
                key={w.id}
                wallet={w}
                onEdit={ww => setEditTarget(ww)}
                onRefresh={load}
                onClick={ww => router.push(`/wallet/${ww.id}`)}
              />
            ))
          )}
        </div>

        {/* ── Arsip ── */}
        {archived.length > 0 && (
          <div className="space-y-3">
            <button
              onClick={() => setShowArchived(v => !v)}
              className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors"
            >
              <svg className={`h-4 w-4 transition-transform ${showArchived ? "rotate-90" : ""}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Wallet diarsipkan ({archived.length})
            </button>

            {showArchived && (
              <div className="space-y-2">
                {archived.map(w => (
                  <div key={w.id}
                    className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 opacity-60">
                    <div
                      className="h-8 w-8 rounded-xl flex items-center justify-center text-white text-xs font-bold shrink-0"
                      style={{ backgroundColor: w.color ?? "#64748b" }}
                    >
                      {w.name.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-600 truncate">{w.name}</p>
                      <p className="text-xs text-slate-400">Diarsipkan</p>
                    </div>
                    <button
                      onClick={() => handleRestore(w.id)}
                      disabled={restoringId === w.id}
                      className="text-xs font-medium text-slate-600 hover:text-slate-900 transition-colors disabled:opacity-40 shrink-0"
                    >
                      {restoringId === w.id ? "Memulihkan..." : "Pulihkan"}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreate && (
        <WalletFormModal
          onClose={() => setShowCreate(false)}
          onSuccess={load}
        />
      )}

      {editTarget && (
        <WalletFormModal
          wallet={editTarget}
          onClose={() => setEditTarget(null)}
          onSuccess={load}
        />
      )}

      {showTransfer && (
        <InternalTransferModal
          onClose={() => setShowTransfer(false)}
          onSuccess={load}
        />
      )}

      {showExternal && (
        <ExternalTransferModal
          onClose={() => setShowExternal(false)}
          onSuccess={load}
        />
      )}
    </DashboardLayout>
  )
}
