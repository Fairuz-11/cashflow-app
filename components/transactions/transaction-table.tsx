"use client"

import { useState, memo } from "react"
import { TransactionData } from "@/types/transaction"
import { Button } from "@/components/ui/button"
import { deleteTransaction } from "@/lib/actions/transaction"
import { useRouter } from "next/navigation"
import { GlassModal } from "@/components/ui/glass-modal"
import { GlassButton } from "@/components/ui/glass-button"
import { cn } from "@/lib/cn"

interface TransactionTableProps {
  transactions: TransactionData[]
  onEdit:       (transaction: TransactionData) => void
  onDelete?:    () => void
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(n)
}
function fmtDate(d: Date) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric", month: "short", year: "numeric",
  }).format(new Date(d))
}

function DeleteConfirmModal({
  transaction, onConfirm, onCancel, isDeleting,
}: {
  transaction: TransactionData
  onConfirm:   () => void
  onCancel:    () => void
  isDeleting:  boolean
}) {
  return (
    <GlassModal
      isOpen
      onClose={onCancel}
      size="sm"
      footer={
        <div className="flex gap-2.5 w-full">
          <GlassButton variant="glass" size="md" fullWidth onClick={onCancel} disabled={isDeleting}>
            Batal
          </GlassButton>
          <GlassButton variant="danger" size="md" fullWidth onClick={onConfirm} loading={isDeleting}>
            Hapus
          </GlassButton>
        </div>
      }
    >
      <div className="space-y-4 py-2">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[18px]"
          style={{ background: "var(--negative-subtle)" }}>
          <svg className="h-6 w-6 text-[var(--negative)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </div>
        <div className="text-center space-y-1">
          <p className="text-base font-bold text-[var(--text-primary)]">Hapus Transaksi?</p>
          <p className="text-sm text-[var(--text-tertiary)]">Tindakan ini tidak dapat dibatalkan.</p>
        </div>
        <div className="rounded-[14px] px-4 py-3"
          style={{ background: "var(--glass-bg-strong)", border: "1px solid var(--border-subtle)" }}>
          <p className="text-sm font-medium text-[var(--text-primary)] truncate">{transaction.description}</p>
          <p className={cn(
            "text-sm font-semibold mt-0.5 font-balance",
            transaction.type === "income" ? "text-[var(--positive)]" : "text-[var(--negative)]"
          )}>
            {transaction.type === "income" ? "+" : "−"}{fmt(transaction.amount)}
          </p>
        </div>
      </div>
    </GlassModal>
  )
}

function TransactionTableComponent({ transactions, onEdit, onDelete }: TransactionTableProps) {
  const router = useRouter()
  const [deletingId,     setDeletingId]     = useState<string | null>(null)
  const [confirmTarget,  setConfirmTarget]  = useState<TransactionData | null>(null)

  const handleConfirmDelete = async () => {
    if (!confirmTarget) return
    setDeletingId(confirmTarget.id)
    try {
      const result = await deleteTransaction(confirmTarget.id)
      if (result.success) {
        setConfirmTarget(null)
        router.refresh()
        onDelete?.()
      }
    } finally { setDeletingId(null) }
  }

  if (!transactions.length) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-2 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-[18px]"
          style={{ background: "var(--glass-bg-strong)" }}>
          <svg className="h-6 w-6 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
        </div>
        <p className="text-sm font-medium text-[var(--text-secondary)]">Belum ada transaksi</p>
      </div>
    )
  }

  return (
    <>
      {/* Desktop table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-[var(--border-subtle)]">
              {["Tanggal", "Keterangan", "Jenis", "Nominal", "Aksi"].map((h, i) => (
                <th key={h} className={cn(
                  "px-4 py-3 text-xs font-semibold text-[var(--text-tertiary)] uppercase tracking-wider",
                  i >= 3 ? "text-right" : "text-left"
                )}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {transactions.map(t => {
              const isIncome = t.type === "income"
              return (
                <tr key={t.id} className="hover:bg-[var(--glass-bg-subtle)] transition-colors">
                  <td className="px-4 py-3 text-sm text-[var(--text-secondary)] whitespace-nowrap">
                    {fmtDate(t.transactionDate)}
                  </td>
                  <td className="px-4 py-3 text-sm text-[var(--text-primary)] max-w-xs truncate">
                    {t.description}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span
                      className="inline-flex px-2 py-0.5 text-[10px] font-semibold rounded-full uppercase"
                      style={{
                        background: isIncome ? "var(--positive-subtle)" : "var(--negative-subtle)",
                        color:      isIncome ? "var(--positive)"        : "var(--negative)",
                      }}
                    >
                      {isIncome ? "Pemasukan" : "Pengeluaran"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-right font-bold font-balance whitespace-nowrap"
                    style={{ color: isIncome ? "var(--positive)" : "var(--negative)" }}>
                    {isIncome ? "+" : "−"}{fmt(t.amount)}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap space-x-1">
                    <Button size="sm" variant="ghost" onClick={() => onEdit(t)} disabled={!!deletingId}>
                      Edit
                    </Button>
                    <Button size="sm" variant="danger" onClick={() => setConfirmTarget(t)} disabled={!!deletingId}>
                      {deletingId === t.id ? "..." : "Hapus"}
                    </Button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="md:hidden divide-y divide-[var(--border-subtle)]">
        {transactions.map(t => {
          const isIncome = t.type === "income"
          return (
            <div key={t.id} className="flex items-center gap-3 py-3.5 hover:bg-[var(--glass-bg-subtle)] transition-colors">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px]"
                style={{ background: isIncome ? "var(--positive-subtle)" : "var(--negative-subtle)" }}>
                <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"
                  style={{ color: isIncome ? "var(--positive)" : "var(--negative)" }}>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                    d={isIncome ? "M5 10l7-7m0 0l7 7m-7-7v18" : "M19 14l-7 7m0 0l-7-7m7 7V3"} />
                </svg>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">{t.description}</p>
                <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">{fmtDate(t.transactionDate)}</p>
              </div>
              <div className="flex flex-col items-end gap-1.5 shrink-0">
                <p className="text-sm font-bold font-balance"
                  style={{ color: isIncome ? "var(--positive)" : "var(--negative)" }}>
                  {isIncome ? "+" : "−"}{fmt(t.amount)}
                </p>
                <div className="flex gap-1">
                  <button onClick={() => onEdit(t)}
                    className="px-2 py-0.5 text-xs font-medium rounded-[6px] text-[var(--text-secondary)] hover:bg-[var(--glass-bg-strong)] transition-colors">
                    Edit
                  </button>
                  <button onClick={() => setConfirmTarget(t)}
                    className="px-2 py-0.5 text-xs font-medium rounded-[6px] text-[var(--negative)] bg-[var(--negative-subtle)] hover:opacity-80 transition-opacity">
                    Hapus
                  </button>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Confirm modal */}
      {confirmTarget && (
        <DeleteConfirmModal
          transaction={confirmTarget}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmTarget(null)}
          isDeleting={deletingId === confirmTarget.id}
        />
      )}
    </>
  )
}

export const TransactionTable = memo(TransactionTableComponent)
