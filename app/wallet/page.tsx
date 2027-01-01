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
import { PageHeader } from "@/components/ui/page-header"
import { GlassButton } from "@/components/ui/glass-button"
import { restoreWallet } from "@/lib/actions/wallet"
import { cn } from "@/lib/cn"
import type { WalletWithBalance, WalletData, WalletActivity } from "@/types/wallet"

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}
function fmtCompact(n: number) {
  const abs = Math.abs(n)
  if (abs >= 1_000_000_000) return "Rp\u00a0" + (abs / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0M"
  if (abs >= 1_000_000)     return "Rp\u00a0" + (abs / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (abs >= 1_000)         return "Rp\u00a0" + (abs / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return fmt(n)
}

/* ── Total Balance Hero ────────────────────────────────────────── */
function TotalHero({ wallets, onTransfer, onExternalSend, onReconcile }: {
  wallets: WalletWithBalance[]
  onTransfer:    () => void
  onExternalSend: () => void
  onReconcile:   () => void
}) {
  const total = wallets.reduce((s, w) => s + w.balance, 0)

  return (
    <section
      aria-label="Total saldo semua wallet"
      className="relative overflow-hidden rounded-[28px] glass-noise glass-shimmer"
      style={{
        background: "linear-gradient(135deg, #0a0a14 0%, #0d1a3a 50%, #0a1428 100%)",
        boxShadow: "0 24px 64px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.08) inset",
      }}
    >
      <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 65%)" }} />

      <div className="relative px-6 py-7 sm:px-8">
        {/* Label */}
        <div className="mb-5 inline-flex items-center gap-2 rounded-full px-3 py-1.5"
          style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.09)" }}>
          <span className="h-1.5 w-1.5 rounded-full bg-blue-400"
            style={{ boxShadow: "0 0 5px rgba(96,165,250,0.6)" }} />
          <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-blue-300/80">Total Saldo</p>
        </div>

        {/* Amount */}
        <p className="mb-1 text-xs text-white/30">Semua wallet aktif</p>
        <p className={cn("text-balance-hero break-long-content", total < 0 ? "text-red-400" : "text-white")}
          style={{ textShadow: "0 2px 32px rgba(59,130,246,0.3)" }}>
          {fmt(total)}
        </p>
        <p className="mt-1.5 text-xs text-white/30">{wallets.length} wallet aktif</p>

        {/* Avatar row */}
        {wallets.length > 0 && (
          <div className="mt-4 flex items-center gap-2">
            {wallets.slice(0, 5).map(w => (
              <div key={w.id}
                className="flex h-6 w-6 items-center justify-center rounded-full border-2 text-[9px] font-bold text-white shrink-0"
                style={{ backgroundColor: w.color ?? "#64748b", borderColor: "rgba(255,255,255,0.15)" }}
                title={w.name}>
                {w.name.charAt(0).toUpperCase()}
              </div>
            ))}
            {wallets.length > 5 && <span className="text-[11px] text-white/40">+{wallets.length - 5} lagi</span>}
          </div>
        )}

        {/* Actions */}
        <div className="mt-5 flex items-center gap-2 flex-wrap">
          {wallets.length >= 2 && (
            <ActionChip onClick={onTransfer} icon="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" label="Transfer" />
          )}
          {wallets.length >= 1 && (
            <ActionChip onClick={onExternalSend} icon="M17 8l4 4m0 0l-4 4m4-4H3" label="Kirim" />
          )}
          {wallets.length >= 1 && (
            <ActionChip onClick={onReconcile} icon="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" label="Sesuaikan" />
          )}
        </div>
      </div>
    </section>
  )
}

function ActionChip({ onClick, icon, label }: { onClick: () => void; icon: string; label: string }) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-white/80 hover:text-white transition-all press-effect"
      style={{ background: "rgba(255,255,255,0.09)", border: "1px solid rgba(255,255,255,0.1)" }}>
      <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
      </svg>
      {label}
    </button>
  )
}

/* ── Breakdown bar ─────────────────────────────────────────────── */
function BreakdownBar({ wallets }: { wallets: WalletWithBalance[] }) {
  const total = wallets.reduce((s, w) => s + Math.max(0, w.balance), 0)
  if (!total) return null
  return (
    <div className="glass-card rounded-[20px] px-5 py-4 sm:px-6">
      <div className="mb-3 flex h-2 overflow-hidden rounded-full" style={{ background: "var(--glass-bg-strong)" }}>
        {wallets.map(w => {
          const pct = Math.max(0, w.balance) / total * 100
          return (
            <div key={w.id} className="h-full transition-all duration-700"
              style={{ width: `${pct}%`, backgroundColor: w.color ?? "var(--accent)" }} />
          )
        })}
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1.5">
        {wallets.map(w => {
          const pct = total > 0 ? Math.round(Math.max(0, w.balance) / total * 100) : 0
          return (
            <div key={w.id} className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: w.color ?? "var(--accent)" }} />
              <span className="text-[11px] text-[var(--text-tertiary)]">{w.name}</span>
              <span className="text-[11px] font-semibold text-[var(--text-secondary)]">{pct}%</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ── Page ──────────────────────────────────────────────────────── */
export default function WalletPage() {
  const router                                       = useRouter()
  const [wallets,       setWallets]                  = useState<WalletWithBalance[]>([])
  const [archived,      setArchived]                 = useState<WalletWithBalance[]>([])
  const [recentAct,     setRecentAct]                = useState<WalletActivity[]>([])
  const [isLoading,     setIsLoading]                = useState(true)
  const [actLoading,    setActLoading]               = useState(true)
  const [userName,      setUserName]                 = useState<string | null>(null)
  const [showCreate,    setShowCreate]               = useState(false)
  const [editTarget,    setEditTarget]               = useState<WalletData | null>(null)
  const [showTransfer,  setShowTransfer]             = useState(false)
  const [showExternal,  setShowExternal]             = useState(false)
  const [showReconcile, setShowReconcile]            = useState(false)
  const [showArchived,  setShowArchived]             = useState(false)
  const [restoringId,   setRestoringId]              = useState<string | null>(null)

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
        const arcRes = await fetch(`/api/wallet/archived?t=${Date.now()}`)
        if (arcRes.ok) setArchived(await arcRes.json())
      }
    } catch {}
    finally { setIsLoading(false) }
  }, [])

  const loadActivity = useCallback(async (active: WalletWithBalance[]) => {
    if (!active.length) { setActLoading(false); return }
    setActLoading(true)
    try {
      const all: WalletActivity[] = []
      await Promise.all(active.slice(0, 3).map(async w => {
        const r = await fetch(`/api/wallet/${w.id}/activity?limit=10&t=${Date.now()}`)
        if (r.ok) all.push(...(await r.json()))
      }))
      all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      setRecentAct(all.slice(0, 10))
    } catch {}
    finally { setActLoading(false) }
  }, [])

  useEffect(() => { void load() }, [load])
  useEffect(() => { if (!isLoading) void loadActivity(wallets) }, [isLoading, wallets, loadActivity])

  const handleRestore = async (id: string) => {
    setRestoringId(id)
    if ((await restoreWallet(id)).success) await load()
    setRestoringId(null)
  }

  const refresh = () => void load()

  return (
    <DashboardLayout userName={userName}>
      <div className="space-y-5 pb-2 stagger-children animate-slide-up">

        {/* Header */}
        <PageHeader
          eyebrow="Keuangan"
          title="Dompet Saya"
          action={
            <div className="flex items-center gap-2">
              {/* Tombol Transfer — hanya muncul jika ada ≥ 2 wallet aktif */}
              {wallets.length >= 2 && (
                <GlassButton
                  variant="glass"
                  size="sm"
                  onClick={() => setShowTransfer(true)}
                  leftIcon={
                    <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                    </svg>
                  }
                >
                  Transfer
                </GlassButton>
              )}
              <GlassButton variant="primary" size="sm" onClick={() => setShowCreate(true)}
                leftIcon={<svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>}>
                Tambah
              </GlassButton>
            </div>
          }
        />

        {/* Hero */}
        {isLoading ? (
          <div className="h-52 rounded-[28px] animate-pulse" style={{ background: "var(--glass-bg)" }} />
        ) : wallets.length > 0 ? (
          <TotalHero wallets={wallets}
            onTransfer={() => setShowTransfer(true)}
            onExternalSend={() => setShowExternal(true)}
            onReconcile={() => setShowReconcile(true)}
          />
        ) : (
          <div className="glass-card rounded-[24px] px-6 py-14 text-center border-dashed">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[18px]"
              style={{ background: "var(--glass-bg-strong)" }}>
              <svg className="h-7 w-7 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-[var(--text-secondary)]">Belum ada wallet</p>
            <p className="mt-1 text-xs text-[var(--text-tertiary)]">Tambahkan wallet pertama untuk mulai melacak saldo</p>
            <GlassButton variant="primary" size="sm" className="mt-5 mx-auto" onClick={() => setShowCreate(true)}>
              Tambah Wallet Pertama
            </GlassButton>
          </div>
        )}

        {/* Breakdown bar */}
        {!isLoading && wallets.length > 1 && (
          <div className="hidden sm:block">
            <BreakdownBar wallets={wallets} />
          </div>
        )}

        {/* 2-col grid */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_320px]">
          {/* Wallet list */}
          <div className="space-y-2.5">
            {isLoading ? (
              [1,2,3].map(i => (
                <div key={i} className="h-20 rounded-[20px] animate-pulse" style={{ background: "var(--glass-bg)" }} />
              ))
            ) : wallets.map(w => (
              <WalletCard key={w.id} wallet={w}
                onEdit={ww => setEditTarget(ww)}
                onRefresh={load}
                onClick={ww => router.push(`/wallet/${ww.id}`)} />
            ))}
          </div>

          {/* Recent activity — desktop sidebar */}
          {wallets.length > 0 && (
            <div className="hidden lg:block glass-card overflow-hidden rounded-[24px]">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Aktivitas</p>
                <span className="text-[11px] text-[var(--text-tertiary)]">{recentAct.length}</span>
              </div>
              <TransferList activities={recentAct} isLoading={actLoading} onRefresh={load} />
            </div>
          )}
        </div>

        {/* Recent activity — mobile */}
        {!isLoading && wallets.length > 0 && (
          <div className="lg:hidden glass-card overflow-hidden rounded-[24px]">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Aktivitas Terbaru</p>
              <span className="text-[11px] text-[var(--text-tertiary)]">{recentAct.length}</span>
            </div>
            <TransferList activities={recentAct} isLoading={actLoading} onRefresh={load} />
          </div>
        )}

        {/* Arsip */}
        {archived.length > 0 && (
          <div className="space-y-2.5">
            <button onClick={() => setShowArchived(v => !v)}
              className="flex items-center gap-2 text-sm font-medium text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] transition-colors press-effect">
              <svg className={cn("h-4 w-4 transition-transform", showArchived && "rotate-90")}
                fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Wallet diarsipkan ({archived.length})
            </button>

            {showArchived && (
              <div className="space-y-2">
                {archived.map(w => (
                  <div key={w.id}
                    className="flex items-center gap-3 rounded-[18px] border border-[var(--border-subtle)] px-4 py-3 opacity-50"
                    style={{ background: "var(--glass-bg-subtle)" }}>
                    <WalletIcon icon={w.icon} color={w.color} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">{w.name}</p>
                      <p className="text-xs text-[var(--text-tertiary)]">Diarsipkan · {fmtCompact(w.balance)}</p>
                    </div>
                    <button onClick={() => handleRestore(w.id)} disabled={restoringId === w.id}
                      className="text-xs font-semibold text-[var(--accent)] hover:opacity-80 transition-opacity disabled:opacity-40 shrink-0 press-effect">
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
      {showCreate && <WalletFormModal onClose={() => setShowCreate(false)} onSuccess={refresh} />}
      {editTarget && <WalletFormModal wallet={editTarget} onClose={() => setEditTarget(null)} onSuccess={refresh} />}
      {showTransfer && <InternalTransferModal onClose={() => setShowTransfer(false)} onSuccess={refresh} />}
      {showExternal && <ExternalTransferModal onClose={() => setShowExternal(false)} onSuccess={refresh} />}
      {showReconcile && <ReconciliationModal onClose={() => setShowReconcile(false)} onSuccess={refresh} />}
    </DashboardLayout>
  )
}
