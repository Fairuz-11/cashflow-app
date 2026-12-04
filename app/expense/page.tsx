"use client"

import { useEffect, useState, useMemo, useCallback } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { TransactionFormModal } from "@/components/transactions/transaction-form-modal"
import { ConfirmModal } from "@/components/ui/confirm-modal"
import { PageHeader } from "@/components/ui/page-header"
import { GlassButton } from "@/components/ui/glass-button"
import { FilterChips } from "@/components/ui/filter-chips"
import { ExportModal } from "@/components/ui/export-modal"
import { ExpenseAreaChart } from "@/components/expense/expense-area-chart"
import { TransactionSearchBar, HighlightText } from "@/components/transactions/transaction-search-bar"
import { useTransactionSearch } from "@/lib/hooks/use-transaction-search"
import { deleteTransaction } from "@/lib/actions/transaction"
import { DeltaBadge } from "@/components/ui/badge"
import type { TransactionData } from "@/types/transaction"
import { useRouter } from "next/navigation"

const PER_PAGE = 20
type TimeFilter = "all" | "today" | "week" | "month"

const TIME_FILTERS: { value: TimeFilter; label: string }[] = [
  { value: "all",   label: "Semua"    },
  { value: "today", label: "Hari ini" },
  { value: "week",  label: "7 hari"   },
  { value: "month", label: "30 hari"  },
]

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}
function fmtCompact(n: number) {
  if (n >= 1_000_000_000) return "Rp\u00a0" + (n / 1_000_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0M"
  if (n >= 1_000_000)     return "Rp\u00a0" + (n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (n >= 1_000)         return "Rp\u00a0" + (n / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return fmt(n)
}
function fmtDate(d: Date) {
  return new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" }).format(new Date(d))
}
function fmtGroup(d: Date): string {
  const date = new Date(d), today = new Date(), yesterday = new Date()
  yesterday.setDate(today.getDate() - 1)
  const same = (a: Date, b: Date) => a.getDate() === b.getDate() && a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()
  if (same(date, today)) return "Hari ini"
  if (same(date, yesterday)) return "Kemarin"
  return new Intl.DateTimeFormat("id-ID", { weekday: "long", day: "numeric", month: "long" }).format(date)
}

function SpendingBreakdown({ transactions }: { transactions: TransactionData[] }) {
  const items = useMemo(() => {
    const map = new Map<string, number>()
    for (const t of transactions) {
      const key = t.description.split(" ").slice(0, 2).join(" ")
      map.set(key, (map.get(key) ?? 0) + t.amount)
    }
    const total = Array.from(map.values()).reduce((s, v) => s + v, 0)
    return Array.from(map.entries())
      .sort((a, b) => b[1] - a[1]).slice(0, 5)
      .map(([label, amount]) => ({ label, amount, pct: total > 0 ? Math.round((amount / total) * 100) : 0 }))
  }, [transactions])

  if (!items.length) return null

  const palette = ["var(--negative)", "#f87171", "#fca5a5", "#fecaca", "#fee2e2"]

  return (
    <div className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5 sm:px-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Kategori</p>
        <span className="text-[11px] text-[var(--text-tertiary)]">{transactions.length} transaksi</span>
      </div>
      <div className="px-5 pt-4 pb-2 sm:px-6">
        <div className="flex h-2 overflow-hidden rounded-full" style={{ background: "var(--glass-bg-strong)" }}>
          {items.map((s, i) => (
            <div key={s.label} className="h-full transition-all duration-500"
              style={{ width: `${s.pct}%`, backgroundColor: palette[i] }} />
          ))}
        </div>
      </div>
      <div className="divide-y divide-[var(--border-subtle)] px-5 pb-3 sm:px-6">
        {items.map((s, i) => (
          <div key={s.label} className="flex items-center gap-3 py-3">
            <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: palette[i] }} />
            <p className="flex-1 truncate text-sm text-[var(--text-secondary)]">{s.label}</p>
            <p className="text-xs text-[var(--text-tertiary)] mr-3">{s.pct}%</p>
            <p className="text-sm font-semibold text-[var(--text-primary)] font-balance">{fmtCompact(s.amount)}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function ExpensePage() {
  const router = useRouter()

  const [transactions,  setTransactions]  = useState<TransactionData[]>([])
  const [isLoading,     setIsLoading]     = useState(true)
  const [userName,      setUserName]      = useState<string | null>(null)
  const [showForm,      setShowForm]      = useState(false)
  const [editTarget,    setEditTarget]    = useState<TransactionData | null>(null)
  const [deleteTarget,  setDeleteTarget]  = useState<TransactionData | null>(null)
  const [deletingId,    setDeletingId]    = useState<string | null>(null)
  const [showExport,    setShowExport]    = useState(false)
  const [page,          setPage]          = useState(1)
  const [filter,        setFilter]        = useState<TimeFilter>("all")

  const { query: search, setQuery: setSearch, isSearching, results: searchResults,
    hasQuery, clearSearch, totalMatches } = useTransactionSearch(transactions, { debounceMs: 300 })

  const fetchTransactions = useCallback(async () => {
    setIsLoading(true)
    try {
      const r = await fetch(`/api/transactions?type=expense&t=${Date.now()}`)
      if (r.ok) setTransactions(await r.json())
    } catch {}
    finally { setIsLoading(false) }
  }, [])

  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const [txRes, userRes] = await Promise.all([
          fetch(`/api/transactions?type=expense&t=${Date.now()}`),
          fetch("/api/user"),
        ])
        if (txRes.ok   && !cancelled) setTransactions(await txRes.json())
        if (userRes.ok && !cancelled) setUserName((await userRes.json()).name)
      } catch {}
      finally { if (!cancelled) setIsLoading(false) }
    }
    void load()
    return () => { cancelled = true }
  }, [])

  const openAdd  = () => { setEditTarget(null); setShowForm(true) }
  const openEdit = (t: TransactionData) => { setEditTarget(t); setShowForm(true) }
  const onSuccess = () => { fetchTransactions(); router.refresh() }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeletingId(deleteTarget.id)
    try {
      const r = await deleteTransaction(deleteTarget.id)
      if (r.success) { setDeleteTarget(null); fetchTransactions(); router.refresh() }
    } finally { setDeletingId(null) }
  }

  const totalAll = useMemo(() => transactions.reduce((s, t) => s + t.amount, 0), [transactions])
  const { thisMonth, thisMonthCount, lastMonth } = useMemo(() => {
    const now = new Date()
    const startThis = new Date(now.getFullYear(), now.getMonth(), 1)
    const startLast = new Date(now.getFullYear(), now.getMonth() - 1, 1)
    const endLast   = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59)
    const thisArr = transactions.filter(t => new Date(t.transactionDate) >= startThis)
    const lastArr = transactions.filter(t => { const d = new Date(t.transactionDate); return d >= startLast && d <= endLast })
    return { thisMonth: thisArr.reduce((s, t) => s + t.amount, 0), thisMonthCount: thisArr.length, lastMonth: lastArr.reduce((s, t) => s + t.amount, 0) }
  }, [transactions])
  const pctChange = lastMonth > 0 ? ((thisMonth - lastMonth) / lastMonth) * 100 : null

  const baseList = useMemo(() => hasQuery ? searchResults.map(r => r.transaction) : transactions, [hasQuery, searchResults, transactions])
  const matchMap = useMemo(() => new Map(searchResults.map(r => [r.transaction.id, r])), [searchResults])
  const filtered = useMemo(() => {
    let r = baseList
    if (filter !== "all") {
      const start = new Date()
      if (filter === "today")      start.setHours(0, 0, 0, 0)
      else if (filter === "week")  start.setDate(start.getDate() - 7)
      else if (filter === "month") start.setMonth(start.getMonth() - 1)
      r = r.filter(t => new Date(t.transactionDate) >= start)
    }
    return r
  }, [baseList, filter])

  const totalFiltered = useMemo(() => filtered.reduce((s, t) => s + t.amount, 0), [filtered])
  const totalPages    = Math.ceil(filtered.length / PER_PAGE)
  const paginated     = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const isFiltering   = hasQuery || filter !== "all"

  const grouped = useMemo(() => {
    const map = new Map<string, TransactionData[]>()
    for (const t of paginated) {
      const key = new Date(t.transactionDate).toISOString().slice(0, 10)
      if (!map.has(key)) map.set(key, [])
      map.get(key)!.push(t)
    }
    return Array.from(map.values()).map(items => ({
      label: fmtGroup(items[0].transactionDate),
      total: items.reduce((s, t) => s + t.amount, 0),
      items,
    }))
  }, [paginated])

  return (
    <DashboardLayout userName={userName}>
      <div className="space-y-5 pb-2 stagger-children animate-slide-up">

        {/* Header */}
        <PageHeader
          eyebrow="Pengeluaran"
          title="Uang Keluar"
          action={
            <div className="flex items-center gap-2">
              <GlassButton variant="glass" size="sm" disabled={!transactions.length}
                onClick={() => setShowExport(true)}
                leftIcon={<svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>}>
                Export
              </GlassButton>
              <GlassButton variant="primary" size="sm" onClick={openAdd}
                leftIcon={<svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>}>
                Tambah
              </GlassButton>
            </div>
          }
        />

        {/* Hero stats */}
        <div className="glass-card glass-shimmer overflow-hidden rounded-[24px] relative">
          <div className="absolute inset-x-0 top-0 h-0.5 rounded-t-[24px]"
            style={{ backgroundColor: "var(--negative)" }} />
          <div className="px-5 py-6 sm:px-7">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-medium text-[var(--text-tertiary)]">Pengeluaran bulan ini</p>
                <p className="mt-1.5 text-balance-lg text-[var(--text-primary)] break-long-content">
                  {fmt(thisMonth)}
                </p>
                <div className="mt-2 flex items-center gap-2.5 flex-wrap">
                  <span className="text-xs text-[var(--text-tertiary)]">{thisMonthCount} transaksi</span>
                  {pctChange !== null && (
                    <>
                      <div className="h-3 w-px bg-[var(--border)]" />
                      {/* Expense: naik = buruk, turun = bagus — invert delta */}
                      <DeltaBadge value={-pctChange} />
                      <span className="text-xs text-[var(--text-tertiary)]">vs bulan lalu</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-5 sm:gap-7">
                {[
                  { label: "Bulan lalu", value: fmtCompact(lastMonth) },
                  { label: "Total",      value: fmtCompact(totalAll)  },
                  { label: "Rata-rata",  value: fmtCompact(transactions.length > 0 ? totalAll / transactions.length : 0) },
                ].map((s, i, arr) => (
                  <div key={s.label} className="flex items-center gap-5 sm:gap-7">
                    <div>
                      <p className="text-[11px] text-[var(--text-tertiary)]">{s.label}</p>
                      <p className="mt-0.5 text-sm font-semibold text-[var(--text-primary)] font-balance">{s.value}</p>
                    </div>
                    {i < arr.length - 1 && <div className="h-8 w-px bg-[var(--border-subtle)]" />}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* 2-col grid */}
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_300px]">
          <div className="space-y-4 min-w-0">
            {isLoading ? (
              <div className="h-64 rounded-[24px] animate-pulse" style={{ background: "var(--glass-bg)" }} />
            ) : (
              <ExpenseAreaChart transactions={transactions} />
            )}

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <TransactionSearchBar
                value={search} onChange={v => { setSearch(v); setPage(1) }}
                onClear={() => { clearSearch(); setPage(1) }}
                isSearching={isSearching} totalMatches={totalMatches} hasQuery={hasQuery}
                placeholder="Cari nama, nominal, atau tanggal..." accentColor="red"
              />
              <FilterChips chips={TIME_FILTERS} value={filter} onChange={v => { setFilter(v); setPage(1) }} />
            </div>

            {/* Transaction list */}
            <div className="glass-card overflow-hidden rounded-[24px]">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">
                  {isFiltering ? "Hasil pencarian" : "Riwayat"}
                </p>
                {filtered.length > 0 && (
                  <div className="flex items-center gap-2">
                    {isFiltering && <span className="text-xs font-bold text-[var(--negative)] font-balance">−{fmtCompact(totalFiltered)}</span>}
                    <span className="text-[11px] text-[var(--text-tertiary)]">{filtered.length} transaksi</span>
                  </div>
                )}
              </div>

              {isLoading ? (
                <div className="divide-y divide-[var(--border-subtle)]">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="flex items-center gap-3 px-5 py-4 animate-pulse">
                      <div className="h-9 w-9 rounded-[12px] shrink-0" style={{ background: "var(--glass-bg-strong)" }} />
                      <div className="flex-1 space-y-2">
                        <div className="h-3 w-28 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
                        <div className="h-2.5 w-16 rounded-full" style={{ background: "var(--glass-bg-subtle)" }} />
                      </div>
                      <div className="h-3 w-14 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
                    </div>
                  ))}
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center px-5 py-14 gap-2 text-center">
                  <p className="text-sm font-medium text-[var(--text-secondary)]">
                    {isFiltering ? "Tidak ada hasil" : "Belum ada pengeluaran"}
                  </p>
                  <p className="text-xs text-[var(--text-tertiary)]">
                    {isFiltering ? "Coba ubah kata kunci atau filter" : "Ketuk Tambah untuk mencatat pengeluaran"}
                  </p>
                </div>
              ) : (
                <div>
                  {grouped.map((group, gi) => (
                    <div key={group.label}>
                      <div className="flex items-center justify-between px-5 py-2 border-b border-[var(--border-subtle)]"
                        style={{ background: "var(--glass-bg-subtle)" }}>
                        <p className="text-[11px] font-semibold text-[var(--text-tertiary)]">{group.label}</p>
                        <p className="text-[11px] font-semibold text-[var(--negative)] font-balance">
                          −{fmtCompact(group.total)}
                        </p>
                      </div>

                      <div className="divide-y divide-[var(--border-subtle)]">
                        {group.items.map(t => (
                          <div key={t.id}
                            className="flex items-center gap-3 px-5 py-3.5 hover:bg-[var(--glass-bg-subtle)] transition-colors">
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px]"
                              style={{ background: "var(--negative-subtle)" }}>
                              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                                style={{ color: "var(--negative)" }}>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                              </svg>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="truncate text-sm font-medium text-[var(--text-primary)]">
                                <HighlightText
                                  text={t.description}
                                  indices={matchMap.get(t.id)?.matches.find(m => m.field === "description")?.indices ?? []}
                                  accentColor="red"
                                />
                              </p>
                              <p className="mt-0.5 text-[11px] text-[var(--text-tertiary)]">{fmtDate(t.transactionDate)}</p>
                            </div>
                            <p className="shrink-0 text-sm font-bold text-[var(--negative)] font-balance">
                              −{fmtCompact(t.amount)}
                            </p>
                            <div className="flex shrink-0 gap-0.5">
                              <button onClick={() => openEdit(t)} aria-label="Edit"
                                className="flex h-7 w-7 items-center justify-center rounded-[8px] text-[var(--text-tertiary)] hover:bg-[var(--glass-bg-strong)] hover:text-[var(--text-primary)] transition-colors">
                                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                </svg>
                              </button>
                              <button onClick={() => setDeleteTarget(t)} aria-label="Hapus"
                                className="flex h-7 w-7 items-center justify-center rounded-[8px] text-[var(--text-tertiary)] hover:bg-[var(--negative-subtle)] hover:text-[var(--negative)] transition-colors">
                                <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                      {gi < grouped.length - 1 && <div className="h-px bg-[var(--border-subtle)]" />}
                    </div>
                  ))}

                  {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-[var(--border-subtle)] px-5 py-3.5">
                      <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
                        className="text-xs font-medium text-[var(--text-secondary)] disabled:opacity-30 hover:text-[var(--text-primary)] transition-colors press-effect">
                        ← Sebelumnya
                      </button>
                      <span className="text-xs text-[var(--text-tertiary)]">{page} / {totalPages}</span>
                      <button onClick={() => setPage(p => Math.min(totalPages, p+1))} disabled={page === totalPages}
                        className="text-xs font-medium text-[var(--text-secondary)] disabled:opacity-30 hover:text-[var(--text-primary)] transition-colors press-effect">
                        Berikutnya →
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="space-y-4">
            {!isLoading && transactions.length > 0 && <SpendingBreakdown transactions={transactions} />}
            {isLoading && <div className="h-48 rounded-[24px] animate-pulse" style={{ background: "var(--glass-bg)" }} />}
          </div>
        </div>
      </div>

      {showExport && (
        <ExportModal transactions={transactions} type="expense" onClose={() => setShowExport(false)} />
      )}

      <ConfirmModal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Hapus pengeluaran?"
        description="Tindakan ini tidak dapat dibatalkan."
        confirmLabel="Hapus"
        isLoading={deletingId === deleteTarget?.id}
        preview={deleteTarget && (
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-[var(--text-primary)] truncate">{deleteTarget.description}</p>
            <p className="text-sm font-bold text-[var(--negative)] font-balance">−{fmt(deleteTarget.amount)}</p>
          </div>
        )}
      />

      <TransactionFormModal
        key={`${showForm}-${editTarget?.id ?? "new"}`}
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditTarget(null) }}
        type="expense"
        transaction={editTarget}
        onSuccess={onSuccess}
      />
    </DashboardLayout>
  )
}
