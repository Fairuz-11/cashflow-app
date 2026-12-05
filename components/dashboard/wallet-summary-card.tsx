"use client"

import { useEffect, useState, useCallback } from "react"
import { useRouter } from "next/navigation"
import { cn } from "@/lib/cn"

interface WalletItem {
  id:      string
  name:    string
  type:    string
  icon:    string | null
  color:   string | null
  balance: number
}

interface WalletSummaryData {
  total:   number
  wallets: WalletItem[]
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(n)
}

function fmtCompact(n: number) {
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return "Rp\u00a0" + (abs / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (abs >= 1_000)     return "Rp\u00a0" + (abs / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return fmt(n)
}

function WalletDot({ color }: { color: string | null }) {
  return (
    <span
      className="h-2 w-2 rounded-full shrink-0"
      style={{ backgroundColor: color ?? "var(--accent)" }}
    />
  )
}

export function WalletSummaryCard() {
  const router = useRouter()
  const [data,      setData]      = useState<WalletSummaryData | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const r = await fetch(`/api/wallet/summary?t=${Date.now()}`)
      if (r.ok) setData(await r.json())
    } catch {}
    finally { setIsLoading(false) }
  }, [])

  useEffect(() => { void load() }, [load])

  if (isLoading) {
    return (
      <div className="glass-card glass-shimmer overflow-hidden rounded-[24px] animate-pulse">
        <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
          <div className="h-3 w-28 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
        </div>
        <div className="px-5 py-4 space-y-3">
          {[1, 2, 3].map(i => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-2 w-2 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
              <div className="h-3 flex-1 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
              <div className="h-3 w-16 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (!data || !data.wallets.length) {
    return (
      <div
        className="glass-card overflow-hidden rounded-[24px] cursor-pointer hover:border-[var(--border-strong)] transition-colors"
        onClick={() => router.push("/wallet")}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Dompet</p>
        </div>
        <div className="px-5 py-6 text-center">
          <p className="text-sm text-[var(--text-tertiary)]">Belum ada wallet</p>
          <p className="text-xs text-[var(--accent)] mt-1 font-semibold">Buat wallet pertama →</p>
        </div>
      </div>
    )
  }

  /* Stacked bar untuk visualisasi distribusi */
  const positiveTotal = data.wallets.reduce((s, w) => s + Math.max(0, w.balance), 0)

  return (
    <div
      className="glass-card glass-shimmer overflow-hidden rounded-[24px] cursor-pointer hover:border-[var(--border-strong)] transition-all card-hover"
      onClick={() => router.push("/wallet")}
      role="link"
      aria-label="Lihat detail dompet"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5">
        <div className="flex items-center gap-2">
          <div className="h-4 w-0.5 rounded-full bg-[var(--accent)]" />
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Dompet</p>
        </div>
        <div className="flex items-center gap-1 text-[11px] text-[var(--accent)]">
          <span>{data.wallets.length} aktif</span>
          <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>

      {/* Total saldo */}
      <div className="px-5 pt-4 pb-3">
        <p className="text-xs font-medium text-[var(--text-tertiary)]">Total semua wallet</p>
        <p className={cn(
          "mt-1 text-xl font-bold tracking-tight font-balance",
          data.total < 0 ? "text-[var(--negative)]" : "text-[var(--text-primary)]"
        )}>
          {fmt(data.total)}
        </p>
      </div>

      {/* Stacked bar distribusi */}
      {positiveTotal > 0 && (
        <div className="px-5 pb-3">
          <div
            className="flex h-1.5 overflow-hidden rounded-full"
            style={{ background: "var(--glass-bg-strong)" }}
          >
            {data.wallets.map(w => {
              const pct = positiveTotal > 0 ? (Math.max(0, w.balance) / positiveTotal) * 100 : 0
              return (
                <div
                  key={w.id}
                  className="h-full transition-all duration-700"
                  style={{ width: `${pct}%`, backgroundColor: w.color ?? "var(--accent)" }}
                />
              )
            })}
          </div>
        </div>
      )}

      {/* Wallet list */}
      <div className="divide-y divide-[var(--border-subtle)]">
        {data.wallets.slice(0, 4).map(w => (
          <div
            key={w.id}
            className="flex items-center gap-3 px-5 py-3"
          >
            <WalletDot color={w.color} />
            <p className="flex-1 min-w-0 text-sm text-[var(--text-secondary)] truncate">{w.name}</p>
            <p className={cn(
              "text-sm font-semibold font-balance shrink-0",
              w.balance < 0 ? "text-[var(--negative)]" : "text-[var(--text-primary)]"
            )}>
              {fmtCompact(w.balance)}
            </p>
          </div>
        ))}
        {data.wallets.length > 4 && (
          <div className="px-5 py-2.5">
            <p className="text-[11px] text-[var(--text-tertiary)]">
              +{data.wallets.length - 4} wallet lainnya
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
