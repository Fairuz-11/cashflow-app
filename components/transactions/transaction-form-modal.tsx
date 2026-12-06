"use client"

import { useState, FormEvent, useCallback } from "react"
import { GlassModal } from "@/components/ui/glass-modal"
import { GlassInput, CurrencyInput, DateInput } from "@/components/ui/glass-input"
import { GlassButton } from "@/components/ui/glass-button"
import { WalletSelector } from "@/components/wallet/wallet-selector"
import { createTransaction, updateTransaction } from "@/lib/actions/transaction"
import type { TransactionData } from "@/types/transaction"

interface TransactionFormModalProps {
  isOpen:       boolean
  onClose:      () => void
  type:         "income" | "expense"
  transaction?: TransactionData | null
  onSuccess:    () => void
}

export function TransactionFormModal({
  isOpen,
  onClose,
  type,
  transaction,
  onSuccess,
}: TransactionFormModalProps) {
  const isEdit   = !!transaction
  const isIncome = type === "income"

  const [description,   setDescription]   = useState(transaction?.description ?? "")
  const [amountRaw,     setAmountRaw]      = useState(transaction ? String(transaction.amount) : "")
  const [amountDisplay, setAmountDisplay]  = useState(
    transaction ? transaction.amount.toLocaleString("id-ID") : ""
  )
  const [date,          setDate]           = useState(
    transaction
      ? new Date(transaction.transactionDate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0]
  )
  const [walletId,      setWalletId]       = useState<string | null>(transaction?.walletId ?? null)
  const [walletBalance, setWalletBalance]  = useState<number | null>(null)
  const [error,         setError]          = useState("")
  const [loading,       setLoading]        = useState(false)

  const title = isEdit
    ? `Edit ${isIncome ? "Pemasukan" : "Pengeluaran"}`
    : `Tambah ${isIncome ? "Pemasukan" : "Pengeluaran"}`

  const amount = parseFloat(amountRaw) || 0

  // Cek saldo tidak cukup secara client-side (expense saja)
  const clientInsufficient =
    !isIncome &&
    walletId !== null &&
    walletBalance !== null &&
    amount > 0 &&
    amount > walletBalance

  const handleAmountChange = (raw: string, display: string) => {
    setAmountRaw(raw)
    setAmountDisplay(display)
  }

  const handleBalanceChange = useCallback((balance: number | null) => {
    setWalletBalance(balance)
  }, [])

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")

    if (!description.trim()) { setError("Keterangan tidak boleh kosong"); return }
    if (isNaN(amount) || amount <= 0) { setError("Nominal harus lebih dari 0"); return }
    if (!date) { setError("Tanggal harus diisi"); return }

    // Client-side guard sebelum hit server
    if (clientInsufficient) {
      setError(`Saldo wallet tidak cukup. Tersedia: Rp ${walletBalance!.toLocaleString("id-ID")}`)
      return
    }

    setLoading(true)
    try {
      const payload = {
        type,
        description: description.trim(),
        amount,
        transactionDate: new Date(date),
        walletId: walletId ?? null,
      }
      const result = isEdit && transaction
        ? await updateTransaction(transaction.id, payload)
        : await createTransaction(payload)

      if (result.success) { onSuccess(); onClose() }
      else setError(result.error || "Terjadi kesalahan")
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <GlassModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="sm"
      footer={
        <div className="flex gap-2.5">
          <GlassButton variant="glass" size="md" fullWidth onClick={onClose} disabled={loading}>
            Batal
          </GlassButton>
          <GlassButton
            variant="primary"
            size="md"
            fullWidth
            type="submit"
            form="tx-form"
            loading={loading}
            disabled={clientInsufficient}
          >
            {isEdit ? "Simpan Perubahan" : "Simpan"}
          </GlassButton>
        </div>
      }
    >
      <form id="tx-form" onSubmit={handleSubmit} className="space-y-4 py-1 pb-2">
        {/* Error */}
        {error && (
          <div
            className="rounded-[12px] border px-3.5 py-2.5"
            style={{
              background: "var(--negative-subtle)",
              borderColor: "color-mix(in srgb, var(--negative) 30%, transparent)",
            }}
          >
            <p className="text-sm text-[var(--negative)]">{error}</p>
          </div>
        )}

        {/* Type indicator */}
        <div
          className="flex items-center gap-2 rounded-[12px] px-3.5 py-2.5"
          style={{
            background: isIncome ? "var(--positive-subtle)" : "var(--negative-subtle)",
            border: `1px solid ${
              isIncome
                ? "color-mix(in srgb, var(--positive) 25%, transparent)"
                : "color-mix(in srgb, var(--negative) 25%, transparent)"
            }`,
          }}
        >
          <div
            className="flex h-6 w-6 items-center justify-center rounded-full"
            style={{ background: isIncome ? "var(--positive)" : "var(--negative)" }}
          >
            <svg className="h-3.5 w-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                d={isIncome ? "M5 10l7-7m0 0l7 7m-7-7v18" : "M19 14l-7 7m0 0l-7-7m7 7V3"} />
            </svg>
          </div>
          <p
            className="text-sm font-semibold"
            style={{ color: isIncome ? "var(--positive)" : "var(--negative)" }}
          >
            {isIncome ? "Pemasukan" : "Pengeluaran"}
          </p>
        </div>

        {/* Date */}
        <DateInput
          label="Tanggal"
          value={date}
          onChange={e => setDate(e.target.value)}
          required
          disabled={loading}
        />

        {/* Description */}
        <GlassInput
          label="Keterangan"
          type="text"
          placeholder="cth. Gaji bulan ini"
          value={description}
          onChange={e => setDescription(e.target.value)}
          required
          disabled={loading}
        />

        {/* Amount */}
        <CurrencyInput
          label="Nominal"
          value={amountDisplay}
          onChange={handleAmountChange}
          placeholder="0"
          disabled={loading}
        />

        {/*
          WalletSelector — sekarang pass requiredAmount untuk live balance check.
          onBalanceChange memberi tahu form saldo wallet yang dipilih.
        */}
        <WalletSelector
          value={walletId}
          onChange={setWalletId}
          type={type}
          requiredAmount={!isIncome ? amount : undefined}
          onBalanceChange={handleBalanceChange}
          disabled={loading}
        />
      </form>
    </GlassModal>
  )
}
