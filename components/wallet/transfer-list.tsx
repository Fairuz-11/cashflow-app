"use client"

import { useState } from "react"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { GlassButton } from "@/components/ui/glass-button"
import { cn } from "@/lib/cn"
import type { WalletActivity } from "@/types/wallet"

interface TransferListProps {
  activities:   WalletActivity[]
  isLoading?:   boolean
  /** Callback dipanggil setelah aksi delete berhasil */
  onRefresh?:   () => void
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(Math.abs(n))
}
function fmtDate(d: Date) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short" }).format(new Date(d))
}
function fmtGroup(d: Date): string {
  const date = new Date(d), today = new Date(), yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  const same = (a: Date, b: Date) =>
    a.getDate() === b.getDate() &&
    a.getMonth() === b.getMonth() &&
    a.getFullYear() === b.getFullYear()
  if (same(date, today))     return "Hari ini"
  if (same(date, yesterday)) return "Kemarin"
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "long" }).format(date)
}

const CFG = {
  income:            { sign: "+", colorVar: "var(--positive)",      label: "Pemasukan"      },
  expense:           { sign: "−", colorVar: "var(--negative)",      label: "Pengeluaran"    },
  transfer_in:       { sign: "+", colorVar: "var(--accent)",        label: "Transfer Masuk" },
  transfer_out:      { sign: "−", colorVar: "var(--text-tertiary)", label: "Transfer Keluar"},
  external_transfer: { sign: "−", colorVar: "#f97316",              label: "Kirim"          },
  adjustment:        { sign: "",  colorVar: "#8b5cf6",              label: "Penyesuaian"    },
} as const

/** Hanya tipe aktivitas ini yang bisa dihapus dari UI */
const DELETABLE_TYPES = new Set(["transfer_in", "transfer_out", "external_transfer"])

export function TransferList({ activities, isLoading, onRefresh }: TransferListProps) {
  const [deletingId,     setDeletingId]     = useState<string | null>(null)
  const [confirmDelete,  setConfirmDelete]  = useState<WalletActivity | null>(null)
  const [deleteError,    setDeleteError]    = useState("")

  const handleDelete = async (activity: WalletActivity) => {
    setDeletingId(activity.id)
    setDeleteError("")
    try {
      let url = ""
      // transfer_in dan transfer_out merujuk ke WalletTransfer yang sama
      if (activity.type === "transfer_in" || activity.type === "transfer_out") {
        url = `/api/wallet/transfer/${activity.relatedId ?? activity.id}`
      } else if (activity.type === "external_transfer") {
        url = `/api/wallet/external-transfer/${activity.relatedId ?? activity.id}`
      }

      if (!url) return

      const r = await fetch(url, { method: "DELETE" })
      const body = await r.json().catch(() => ({}))

      if (r.ok) {
        setConfirmDelete(null)
        onRefresh?.()
      } else {
        setDeleteError((body as { error?: string }).error ?? "Gagal menghapus")
      }
    } catch {
      setDeleteError("Terjadi kesalahan. Coba lagi.")
    } finally {
      setDeletingId(null)
    }
  }

  /* Loading skeleton */
  if (isLoading) {
    return (
      <div className="divide-y divide-[var(--border-subtle)]">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex items-center gap-3 px-5 py-4 animate-pulse">
            <div className="h-9 w-9 rounded-[12px] shrink-0" style={{ background: "var(--glass-bg-strong)" }} />
            <div className="flex-1 space-y-2">
              <div className="h-3 w-28 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
              <div className="h-2.5 w-16 rounded-full" style={{ background: "var(--glass-bg-subtle)" }} />
            </div>
            <div className="h-3 w-16 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
          </div>
        ))}
      </div>
    )
  }

  /* Empty */
  if (!activities.length) {
    return (
      <div className="flex flex-col items-center justify-center px-5 py-14 gap-2 text-center">
        <div
          className="flex h-12 w-12 items-center justify-center rounded-[18px]"
          style={{ background: "var(--glass-bg-strong)" }}
        >
          <svg className="h-6 w-6 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
          </svg>
        </div>
        <p className="text-sm font-medium text-[var(--text-secondary)]">Belum ada aktivitas</p>
        <p className="text-xs text-[var(--text-tertiary)]">Transaksi dan transfer akan muncul di sini</p>
      </div>
    )
  }

  /* Group by date */
  const grouped = new Map<string, WalletActivity[]>()
  for (const a of activities) {
    const key = new Date(a.date).toISOString().slice(0, 10)
    if (!grouped.has(key)) grouped.set(key, [])
    grouped.get(key)!.push(a)
  }

  return (
    <>
      <div>
        {Array.from(grouped.entries()).map(([, items]) => (
          <div key={items[0].id + "-group"}>
            {/* Date group header */}
            <div
              className="flex items-center justify-between px-5 py-2 border-b border-[var(--border-subtle)]"
              style={{ background: "var(--glass-bg-subtle)" }}
            >
              <p className="text-[11px] font-semibold text-[var(--text-tertiary)]">{fmtGroup(items[0].date)}</p>
              <p className="text-[11px] font-semibold text-[var(--text-secondary)]">
                {fmt(items.reduce((s, a) => s + a.signed, 0))}
              </p>
            </div>

            {/* Items */}
            <div className="divide-y divide-[var(--border-subtle)]">
              {items.map(a => {
                const cfg        = CFG[a.type as keyof typeof CFG] ?? CFG.income
                const isPositive = a.signed >= 0
                const amtColor   = a.type === "adjustment"
                  ? (isPositive ? "var(--positive)" : "var(--negative)")
                  : cfg.colorVar
                const canDelete  = DELETABLE_TYPES.has(a.type) && onRefresh
                const isDeleting = deletingId === a.id

                return (
                  <div
                    key={a.id}
                    className="flex items-center gap-3 px-5 py-3.5 hover:bg-[var(--glass-bg-subtle)] transition-colors group"
                  >
                    {/* Avatar */}
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px]"
                      style={{ background: `${cfg.colorVar}18` }}
                    >
                      {a.relatedWallet ? (
                        <WalletIcon
                          icon={a.relatedWallet.icon ?? null}
                          color={a.relatedWallet.color ?? null}
                          size="xs"
                        />
                      ) : (
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: cfg.colorVar }}
                        />
                      )}
                    </div>

                    {/* Info */}
                    <div className="flex-1 min-w-0">
                      <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                        {a.description}
                      </p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] font-semibold" style={{ color: cfg.colorVar }}>
                          {cfg.label}
                        </span>
                        <span className="text-[10px] text-[var(--border-strong)]">·</span>
                        <span className="text-[10px] text-[var(--text-tertiary)]">{fmtDate(a.date)}</span>
                      </div>
                      {a.note && (
                        <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)] truncate">{a.note}</p>
                      )}
                    </div>

                    {/* Amount */}
                    <p
                      className={cn("shrink-0 text-sm font-bold font-balance")}
                      style={{ color: amtColor }}
                    >
                      {cfg.sign}{fmt(a.amount)}
                    </p>

                    {/* Delete button — hanya untuk transfer */}
                    {canDelete && (
                      <button
                        onClick={() => { setDeleteError(""); setConfirmDelete(a) }}
                        disabled={isDeleting}
                        className={cn(
                          "shrink-0 flex h-7 w-7 items-center justify-center rounded-[8px]",
                          "text-[var(--text-tertiary)]",
                          "opacity-0 group-hover:opacity-100 transition-opacity",
                          "hover:bg-[var(--negative-subtle)] hover:text-[var(--negative)]",
                          "disabled:opacity-30"
                        )}
                        aria-label="Hapus transfer"
                      >
                        {isDeleting ? (
                          <div className="h-3.5 w-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
                        ) : (
                          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        )}
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Delete confirmation modal */}
      {confirmDelete && (
        <div className="fixed inset-0 z-[300] flex items-end justify-center sm:items-center sm:p-4">
          <div
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => { setConfirmDelete(null); setDeleteError("") }}
          />
          <div
            className="relative w-full overflow-hidden rounded-t-[28px] sm:rounded-[28px] sm:max-w-xs"
            style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", boxShadow: "var(--shadow-float-value)" }}
          >
            <div className="mx-auto mt-3 h-1 w-10 rounded-full sm:hidden" style={{ background: "var(--border-strong)" }} />
            <div className="px-5 py-6 space-y-4">
              {/* Icon */}
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-[18px]"
                style={{ background: "var(--negative-subtle)" }}
              >
                <svg className="h-6 w-6 text-[var(--negative)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </div>

              <div className="text-center space-y-1">
                <p className="text-base font-bold text-[var(--text-primary)]">Hapus transfer?</p>
                <p className="text-sm text-[var(--text-tertiary)]">
                  Saldo kedua wallet akan dikembalikan secara otomatis.
                </p>
              </div>

              {/* Preview */}
              <div
                className="rounded-[14px] px-4 py-3"
                style={{ background: "var(--glass-bg-strong)", border: "1px solid var(--border-subtle)" }}
              >
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">{confirmDelete.description}</p>
                <p className="text-sm font-bold text-[var(--negative)] font-balance mt-0.5">
                  {fmt(confirmDelete.amount)}
                </p>
              </div>

              {deleteError && (
                <p className="text-xs text-[var(--negative)]">{deleteError}</p>
              )}

              <div className="flex gap-2">
                <GlassButton
                  variant="glass"
                  size="md"
                  fullWidth
                  onClick={() => { setConfirmDelete(null); setDeleteError("") }}
                  disabled={!!deletingId}
                >
                  Batal
                </GlassButton>
                <GlassButton
                  variant="danger"
                  size="md"
                  fullWidth
                  onClick={() => handleDelete(confirmDelete)}
                  loading={deletingId === confirmDelete.id}
                >
                  Hapus
                </GlassButton>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
