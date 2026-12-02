"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { WalletCard } from "@/components/wallet/wallet-card"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { TransferList } from "@/components/wallet/transfer-list"
import { WalletFormModal } from "@/components/wallet/wallet-form-modal"
import { InternalTransferModal } from "@/components/wallet/internal-transfer-modal"
import { ExternalTransferModal } from "@/components/wallet/external-transfer-modal"
import { ReconciliationModal } from "@/components/wallet/reconciliation-modal"
import { restoreWallet } from "@/lib/actions/wallet"
import type { WalletWithBalance, WalletData, WalletActivity } from "@/types/wallet"

// ─── Formatters ───────────────────────────────────────────────────
function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(n)
}

function fmtCompact(n: number) {
  const abs = Math.abs(n)
  if (abs >= 1_000_000_000) return "Rp\u00a0" + (abs / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0M"
  if (abs >= 1_000_000)     return "Rp\u00a0" + (abs / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (abs >= 1_000)         return "Rp\u00a0" + (abs / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return fmt(n)
}

// ─── Total Balance Hero ───────────────────────────────────────────
function TotalBalanceHero({
  wallets,
  onTransfer,
  onExternalSend,
  onReconcile,
}: {
  wallets:       WalletWithBalance[]
  onTransfer:    () => void
  onExternalSend: () => void
  onReconcile:   () => void
}) {
  const total      = wallets.reduce((s, w) => s + w.balance, 0)
  const isNegative = total < 0

  return (
    <section
      className="relative overflow-hidden rounded-2xl px-6 py-7 sm:px-8"
      style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e3a5f 55%, #1e293b 100%)" }}
    >
      {/* Noise texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
          backgroundSize: "128px 128px",
        }}
        aria-hidden="true"
      />
      {/* Blue glow */}
      <div
        className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 65%)" }}
        aria-hidden="true"
      />
      {/* Shimmer top */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.1), rgba(147,197,253,0.2), transparent)" }}
        aria-hidden="true"
      />

      <div className="relative">
        {/* Label */}
        <div className="mb-5 flex items-center gap-2">
          <div
            className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse"
            style={{ boxShadow: "0 0 6px rgba(96,165,250,0.8)" }}
          />
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-blue-300/70">
            Total Saldo
          </p>
        </div>

        {/* Total amount */}
        <p className="text-xs text-white/30 mb-2">Semua wallet aktif</p>
        <p
          className={`text-4xl font-bold tracking-tight sm:text-5xl ${
            isNegative ? "text-red-400" : "text-white"
          }`}
          style={{ textShadow: "0 2px 24px rgba(59,130,246,0.25)" }}
        >
          {fmt(total)}
        </p>
        <p className="mt-1.5 text-xs text-white/30">
          {wallets.length} wallet aktif
        </p>

        {/* Wallet color dots */}
        {wallets.length > 0 && (
          <div className="mt-4 flex items-center gap-2">
            {wallets.slice(0, 5).map(w => (
              <div
                key={w.id}
                className="h-6 w-6 rounded-full border-2 flex items-center justify-center text-white text-[9px] font-bold shrink-0"
                style={{
                  backgroundColor: w.color ?? "#64748b",
                  borderColor: "rgba(255,255,255,0.15)",
                }}
                title={w.name}
              >
                {w.name.charAt(0).toUpperCase()}
              </div>
            ))}
            {wallets.length > 5 && (
              <span className="text-[11px] text-white/40">+{wallets.length - 5} lagi</span>
            )}
          </div>
        )}

        {/* Action bar */}
        <div className="mt-5 flex items-center gap-2">
          {wallets.length >= 2 && (
            <button
              onClick={onTransfer}
              className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white/80 transition-all hover:text-white"
              style={{ background: "rgba(255,255,255,0.09)", border: "1px solid rgba(255,255,255,0.1)" }}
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
              onClick={onExternalSend}
              className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white/80 transition-all hover:text-white"
              style={{ background: "rgba(255,255,255,0.09)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
              Kirim
            </button>
          )}
          {wallets.length >= 1 && (
            <button
              onClick={onReconcile}
              className="flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-white/80 transition-all hover:text-white"
              style={{ background: "rgba(255,255,255,0.09)", border: "1px solid rgba(255,255,255,0.1)" }}
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
              </svg>
              Sesuaikan
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

// ─── Wallet Breakdown Bar ─────────────────────────────────────────
function WalletBreakdown({ wallets }: { wallets: WalletWithBalance[] }) {
  if (wallets.length === 0) return null
  const total = wallets.reduce((s, w) => s + Math.max(0, w.balance), 0)

  return (
    <div
      className="rounded-2xl border border-slate-200 bg-white px-5 py-4 sm:px-6"
      style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}
    >
      {/* Stacked bar */}
      <div className="mb-3 flex h-2 overflow-hidden rounded-full bg-slate-100">
        {wallets.map(w => {
          const pct = total > 0 ? Math.max(0, w.balance) / total * 100 : 0
          return (
            <div
              key={w.id}
              className="h-full transition-all duration-700"
              style={{ width: `${pct}%`, backgroundColor: w.color ?? "#64748b" }}
              title={`${w.name}: ${fmtCompact(w.balance)}`}
            />
          )
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {wallets.map(w => {
          const pct = total > 0 ? Math.round(Math.max(0, w.balance) / total * 100) : 0
          return (
            <div key={w.id} className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: w.color ?? "#64748b" }}
              />
              <span className="text-[11px] text-slate-500">{w.name}</span>
              <span className="text-[11px] font-semibold text-slate-700">{pct}%</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────
export default function WalletPage() {
  const router                                      = useRouter()
  const [wallets,       setWallets]                 = useState<WalletWithBalance[]>([])
  const [archived,      setArchived]                = useState<WalletWithBalance[]>([])
  const [recentAct,     setRecentAct]               = useState<WalletActivity[]>([])
  const [isLoading,     setIsLoading]               = useState(true)
  const [actLoading,    setActLoading]              = useState(true)
  const [userName,      setUserName]                = useState<string | null>(null)
  const [showCreate,    setShowCreate]              = useState(false)
  const [editTarget,    setEditTarget]              = useState<WalletData | null>(null)
  const [showTransfer,  setShowTransfer]            = useState(false)
  const [showExternal,  setShowExternal]            = useState(false)
  const [showReconcile, setShowReconcile]           = useState(false)
  const [showArchived,  setShowArchived]            = useState(false)
  const [restoringId,   setRestoringId]             = useState<string | null>(null)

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

        // Arsip diambil terpisah
        const arcRes = await fetch(`/api/wallet/archived?t=${Date.now()}`)
        if (arcRes.ok) setArchived(await arcRes.json())
      }
    } catch {}
    finally { setIsLoading(false) }
  }, [])

  const loadRecentActivity = useCallback(async (activeWallets: WalletWithBalance[]) => {
    if (activeWallets.length === 0) { setActLoading(false); return }
    setActLoading(true)
    try {
      // Ambil activity dari wallet pertama sebagai "recent global"
      // (cukup representatif untuk dashboard overview)
      const all: WalletActivity[] = []
      await Promise.all(
        activeWallets.slice(0, 3).map(async w => {
          const res = await fetch(`/api/wallet/${w.id}/activity?limit=10&t=${Date.now()}`)
          if (res.ok) all.push(...(await res.json()))
        })
      )
      // Sort dan ambil 10 terbaru
      all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      setRecentAct(all.slice(0, 10))
    } catch {}
    finally { setActLoading(false) }
  }, [])

  useEffect(() => { void load() }, [load])

  useEffect(() => {
    if (!isLoading) void loadRecentActivity(wallets)
  }, [isLoading, wallets, loadRecentActivity])

  const handleRestore = async (id: string) => {
    setRestoringId(id)
    const result = await restoreWallet(id)
    if (result.success) await load()
    setRestoringId(null)
  }

  const handleRefresh = () => void load()

  return (
    <DashboardLayout userName={userName}>
      <div className="mx-auto max-w-2xl space-y-5 pb-24 lg:max-w-none lg:pb-8">

        {/* ── 1. Header ── */}
        <div className="flex items-center justify-between gap-3">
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
        </div>

        {/* ── 2. Hero or empty ── */}
        {isLoading ? (
          <div className="h-52 rounded-2xl bg-slate-200 animate-pulse" />
        ) : wallets.length > 0 ? (
          <TotalBalanceHero
            wallets={wallets}
            onTransfer={() => setShowTransfer(true)}
            onExternalSend={() => setShowExternal(true)}
            onReconcile={() => setShowReconcile(true)}
          />
        ) : (
          /* Empty state */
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
              Tambah Wallet Pertama
            </button>
          </div>
        )}

        {/* ── 3. Breakdown bar (desktop — lebih informatif) ── */}
        {!isLoading && wallets.length > 1 && (
          <div className="hidden sm:block">
            <WalletBreakdown wallets={wallets} />
          </div>
        )}

        {/* ── 4. Desktop 2-col: wallet list + recent activity ── */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">

          {/* LEFT: wallet cards */}
          <div className="space-y-3">
            {isLoading ? (
              [1, 2, 3].map(i => (
                <div key={i} className="h-20 rounded-2xl bg-slate-100 animate-pulse" />
              ))
            ) : wallets.length > 0 ? (
              wallets.map(w => (
                <WalletCard
                  key={w.id}
                  wallet={w}
                  onEdit={ww => setEditTarget(ww)}
                  onRefresh={load}
                  onClick={ww => router.push(`/wallet/${ww.id}`)}
                />
              ))
            ) : null}
          </div>

          {/* RIGHT: recent activity (desktop only) */}
          {wallets.length > 0 && (
            <div
              className="hidden lg:block overflow-hidden rounded-2xl border border-slate-200 bg-white"
              style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}
            >
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Aktivitas Terbaru
                </p>
                <span className="text-[11px] text-slate-400">{recentAct.length} aktivitas</span>
              </div>
              <TransferList activities={recentAct} isLoading={actLoading} />
            </div>
          )}
        </div>

        {/* ── 5. Recent activity (mobile only) ── */}
        {!isLoading && wallets.length > 0 && (
          <div
            className="lg:hidden overflow-hidden rounded-2xl border border-slate-200 bg-white"
            style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Aktivitas Terbaru
              </p>
              <span className="text-[11px] text-slate-400">{recentAct.length} aktivitas</span>
            </div>
            <TransferList activities={recentAct} isLoading={actLoading} />
          </div>
        )}

        {/* ── 6. Arsip ── */}
        {archived.length > 0 && (
          <div className="space-y-3">
            <button
              onClick={() => setShowArchived(v => !v)}
              className="flex items-center gap-2 text-sm font-medium text-slate-500 hover:text-slate-700 transition-colors"
            >
              <svg
                className={`h-4 w-4 transition-transform ${showArchived ? "rotate-90" : ""}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Wallet diarsipkan ({archived.length})
            </button>

            {showArchived && (
              <div className="space-y-2">
                {archived.map(w => (
                  <div
                    key={w.id}
                    className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-3 opacity-60"
                  >
                    <WalletIcon icon={w.icon} color={w.color} size="sm" />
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

      {/* ── Modals ── */}
      {showCreate && (
        <WalletFormModal
          onClose={() => setShowCreate(false)}
          onSuccess={handleRefresh}
        />
      )}

      {editTarget && (
        <WalletFormModal
          wallet={editTarget}
          onClose={() => setEditTarget(null)}
          onSuccess={handleRefresh}
        />
      )}

      {showTransfer && (
        <InternalTransferModal
          onClose={() => setShowTransfer(false)}
          onSuccess={handleRefresh}
        />
      )}

      {showExternal && (
        <ExternalTransferModal
          onClose={() => setShowExternal(false)}
          onSuccess={handleRefresh}
        />
      )}

      {showReconcile && (
        <ReconciliationModal
          onClose={() => setShowReconcile(false)}
          onSuccess={handleRefresh}
        />
      )}
    </DashboardLayout>
  )
}
