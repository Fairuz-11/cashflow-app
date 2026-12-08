"use client"

import { useEffect, useState } from "react"
import { createInternalTransfer } from "@/lib/actions/wallet"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { DarkModalHeader } from "@/components/wallet/modal-header"
import { GlassButton } from "@/components/ui/glass-button"
import { CurrencyInput, DateInput, GlassInput } from "@/components/ui/glass-input"
import type { WalletWithBalance } from "@/types/wallet"

interface InternalTransferModalProps {
  defaultFromId?: string | null
  onClose:   () => void
  onSuccess: () => void
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR", minimumFractionDigits: 0,
  }).format(n)
}

function fmtBalance(n: number) {
  if (Math.abs(n) >= 1_000_000)
    return "Rp\u00a0" + (Math.abs(n) / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (Math.abs(n) >= 1_000)
    return "Rp\u00a0" + (Math.abs(n) / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return fmt(n)
}

type Step = "form" | "confirm"

/** Class CSS untuk elemen <select> — konsisten dengan GlassInput */
const SELECT_CLS =
  "w-full rounded-[12px] border border-[var(--border)] bg-[var(--glass-bg)] " +
  "px-3.5 py-2.5 text-sm text-[var(--text-primary)] " +
  "focus:border-[var(--accent)] focus:outline-none focus:ring-2 focus:ring-[var(--accent-subtle)] " +
  "disabled:opacity-50 transition-all"

export function InternalTransferModal({ defaultFromId, onClose, onSuccess }: InternalTransferModalProps) {
  const [wallets,       setWallets]       = useState<WalletWithBalance[]>([])
  const [isLoading,     setIsLoading]     = useState(true)
  const [step,          setStep]          = useState<Step>("form")
  const [fromId,        setFromId]        = useState<string>(defaultFromId ?? "")
  const [toId,          setToId]          = useState<string>("")
  const [amountRaw,     setAmountRaw]     = useState("0")
  const [amountDisplay, setAmountDisplay] = useState("")
  const [note,          setNote]          = useState("")
  const [date,          setDate]          = useState(new Date().toISOString().split("T")[0])
  const [isSaving,      setIsSaving]      = useState(false)
  const [error,         setError]         = useState("")

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/wallet")
        if (res.ok) {
          const data: WalletWithBalance[] = await res.json()
          const active = data.filter(w => w.status === "active")
          setWallets(active)
          // Auto-pilih wallet pertama sebagai asal jika defaultFromId tidak disediakan
          if (!defaultFromId && active.length >= 1) setFromId(active[0].id)
        }
      } catch {}
      finally { setIsLoading(false) }
    }
    void load()
  }, [defaultFromId])

  const fromWallet          = wallets.find(w => w.id === fromId) ?? null
  const toWallet            = wallets.find(w => w.id === toId)   ?? null
  const amount              = Number(amountRaw) || 0
  const insufficientBalance = fromWallet !== null && amount > fromWallet.balance && amount > 0

  // Opsi dropdown — wallet asal tidak muncul di tujuan dan sebaliknya
  const fromOptions = wallets.filter(w => w.id !== toId)
  const toOptions   = wallets.filter(w => w.id !== fromId)

  // Proyeksi saldo setelah transfer (untuk preview)
  const fromAfter = fromWallet ? fromWallet.balance - amount : null
  const toAfter   = toWallet   ? toWallet.balance   + amount : null

  // Form bisa dilanjutkan ke konfirmasi jika semua field valid
  const canProceed =
    Boolean(fromId) &&
    Boolean(toId) &&
    fromId !== toId &&
    amount > 0 &&
    !insufficientBalance

  /* ── Handlers ── */

  const handleToConfirm = (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!fromId)              { setError("Pilih wallet asal"); return }
    if (!toId)                { setError("Pilih wallet tujuan"); return }
    if (fromId === toId)      { setError("Wallet asal dan tujuan tidak boleh sama"); return }
    if (amount <= 0)          { setError("Nominal harus lebih dari 0"); return }
    if (insufficientBalance)  {
      setError(`Saldo tidak cukup. Tersedia: ${fmt(fromWallet!.balance)}`)
      return
    }

    setStep("confirm")
  }

  const handleConfirm = async () => {
    if (isSaving) return   // Cegah double submit
    setIsSaving(true)
    setError("")
    try {
      const r = await createInternalTransfer({
        fromWalletId: fromId,
        toWalletId:   toId,
        amount,
        note:         note.trim() || undefined,
        transferDate: new Date(date),
      })
      if (r.success) {
        onSuccess()
        onClose()
      } else {
        setError(r.error ?? "Terjadi kesalahan. Silakan coba lagi.")
        setStep("form")
      }
    } catch {
      setError("Terjadi kesalahan jaringan. Silakan coba lagi.")
      setStep("form")
    } finally {
      setIsSaving(false)
    }
  }

  /* ── Render ── */

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      {/* Backdrop — tidak bisa ditutup saat menyimpan */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={!isSaving ? onClose : undefined}
      />

      <div
        className="relative w-full overflow-hidden rounded-t-[28px] sm:rounded-[28px] sm:max-w-sm animate-bottom-sheet sm:animate-scale-in"
        style={{
          background:  "var(--bg-elevated)",
          border:      "1px solid var(--border)",
          boxShadow:   "var(--shadow-float-value)",
        }}
      >
        <DarkModalHeader
          eyebrow="Transfer Internal"
          title={step === "confirm" ? "Konfirmasi Transfer" : "Pindah Saldo"}
          subtitle={
            step === "confirm"
              ? "Periksa detail sebelum melanjutkan"
              : "Pindahkan saldo antar wallet kamu"
          }
          onClose={onClose}
        />

        {/* Step indicator — hanya tampil saat form/confirm, bukan loading/empty */}
        {!isLoading && wallets.length >= 2 && (
          <div className="flex items-center gap-0 border-b border-[var(--border-subtle)]">
            {(["form", "confirm"] as Step[]).map((s, i) => {
              const isActive   = step === s
              const isDone     = s === "form" && step === "confirm"
              const labels     = ["1\u2009Isi form", "2\u2009Konfirmasi"]
              return (
                <div
                  key={s}
                  className="flex-1 flex items-center justify-center gap-1.5 py-2.5 text-xs font-semibold transition-colors"
                  style={{
                    color: isActive
                      ? "var(--accent)"
                      : isDone
                        ? "var(--positive)"
                        : "var(--text-disabled)",
                    borderBottom: isActive
                      ? "2px solid var(--accent)"
                      : isDone
                        ? "2px solid var(--positive)"
                        : "2px solid transparent",
                    marginBottom: "-1px",
                  }}
                >
                  {isDone ? (
                    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  ) : (
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded-full text-[9px] font-bold"
                      style={{
                        background: isActive ? "var(--accent)" : "var(--glass-bg-strong)",
                        color: isActive ? "white" : "var(--text-disabled)",
                      }}
                    >
                      {i + 1}
                    </span>
                  )}
                  {labels[i]}
                </div>
              )
            })}
          </div>
        )}

        {/* ── LOADING STATE ── */}
        {isLoading && (
          <div className="px-5 py-10 flex items-center justify-center gap-3">
            <div className="h-5 w-5 rounded-full border-2 border-[var(--accent)] border-t-transparent animate-spin" />
            <p className="text-sm text-[var(--text-tertiary)]">Memuat daftar wallet…</p>
          </div>
        )}

        {/* ── EMPTY STATE — kurang dari 2 wallet ── */}
        {!isLoading && wallets.length < 2 && (
          <div className="px-5 py-8 text-center space-y-3">
            <div
              className="mx-auto flex h-12 w-12 items-center justify-center rounded-[18px]"
              style={{ background: "var(--glass-bg-strong)" }}
            >
              <svg className="h-6 w-6 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Butuh minimal 2 wallet
            </p>
            <p className="text-xs text-[var(--text-tertiary)] max-w-xs mx-auto leading-relaxed">
              Buat setidaknya dua wallet aktif terlebih dahulu sebelum melakukan transfer.
            </p>
            <div className="pt-2">
              <GlassButton variant="glass" size="sm" onClick={onClose}>
                Tutup
              </GlassButton>
            </div>
          </div>
        )}

        {/* ── FORM STEP ── */}
        {!isLoading && wallets.length >= 2 && step === "form" && (
          <form onSubmit={handleToConfirm}>
            <div className="px-5 py-5 space-y-5 max-h-[65vh] overflow-y-auto overscroll-contain">

              {/* Wallet asal dan tujuan */}
              <div className="space-y-3">
                {/* Dari */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-1.5">
                    Dari Wallet
                  </label>
                  <select
                    value={fromId}
                    onChange={e => {
                      setFromId(e.target.value)
                      // Reset tujuan jika sama dengan asal baru
                      if (e.target.value === toId) setToId("")
                    }}
                    disabled={isSaving}
                    className={SELECT_CLS}
                    aria-label="Wallet asal"
                  >
                    <option value="">— Pilih wallet asal —</option>
                    {fromOptions.map(w => (
                      <option key={w.id} value={w.id}>
                        {w.name} · {fmtBalance(w.balance)}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Panah pemisah */}
                <div className="flex items-center gap-3 px-1">
                  <div className="flex-1 h-px" style={{ background: "var(--border-subtle)" }} />
                  <div
                    className="flex h-8 w-8 items-center justify-center rounded-full shrink-0"
                    style={{ background: "var(--glass-bg-strong)", border: "1px solid var(--border)" }}
                  >
                    <svg className="h-4 w-4 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  <div className="flex-1 h-px" style={{ background: "var(--border-subtle)" }} />
                </div>

                {/* Ke */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-1.5">
                    Ke Wallet
                  </label>
                  <select
                    value={toId}
                    onChange={e => setToId(e.target.value)}
                    disabled={isSaving || !fromId}
                    className={SELECT_CLS}
                    aria-label="Wallet tujuan"
                  >
                    <option value="">— Pilih wallet tujuan —</option>
                    {toOptions.map(w => (
                      <option key={w.id} value={w.id}>
                        {w.name} · {fmtBalance(w.balance)}
                      </option>
                    ))}
                  </select>
                  {!fromId && (
                    <p className="mt-1 text-xs text-[var(--text-tertiary)]">
                      Pilih wallet asal terlebih dahulu
                    </p>
                  )}
                </div>
              </div>

              {/* Preview saldo sebelum + sesudah transfer */}
              {(fromWallet || toWallet) && (
                <div className="grid grid-cols-2 gap-2">
                  {([
                    fromWallet ? { w: fromWallet, label: "Saldo tersedia", after: fromAfter } : null,
                    toWallet   ? { w: toWallet,   label: "Saldo saat ini",  after: toAfter   } : null,
                  ] as ({ w: WalletWithBalance; label: string; after: number | null } | null)[])
                    .filter((x): x is { w: WalletWithBalance; label: string; after: number | null } => x !== null)
                    .map(({ w, label, after }) => (
                      <div
                        key={w.id}
                        className="rounded-[14px] px-3 py-3"
                        style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}
                      >
                        <div className="flex items-center gap-2 mb-1.5">
                          <WalletIcon icon={w.icon} color={w.color} size="xs" />
                          <p className="text-xs font-medium text-[var(--text-secondary)] truncate">{w.name}</p>
                        </div>
                        <p className={`text-sm font-bold font-balance ${
                          w.balance < 0 ? "text-[var(--negative)]" : "text-[var(--text-primary)]"
                        }`}>
                          {fmt(w.balance)}
                        </p>
                        {/* Proyeksi saldo setelah transfer */}
                        {amount > 0 && after !== null && (
                          <p className={`text-[10px] font-semibold mt-1 font-balance ${
                            after < 0 ? "text-[var(--negative)]" : "text-[var(--positive)]"
                          }`}>
                            → {fmtBalance(after)}
                          </p>
                        )}
                        <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">{label}</p>
                      </div>
                    ))}
                </div>
              )}

              {/* Nominal transfer */}
              <CurrencyInput
                label="Nominal"
                value={amountDisplay}
                onChange={(raw, display) => {
                  setAmountRaw(raw || "0")
                  setAmountDisplay(display)
                }}
                error={
                  insufficientBalance
                    ? `Saldo tidak cukup. Tersedia ${fmt(fromWallet!.balance)}`
                    : undefined
                }
                disabled={isSaving}
              />

              {/* Tanggal transfer */}
              <DateInput
                label="Tanggal Transfer"
                value={date}
                onChange={e => setDate(e.target.value)}
                disabled={isSaving}
              />

              {/* Catatan opsional */}
              <div>
                <GlassInput
                  label="Catatan"
                  type="text"
                  placeholder="cth. Top up GoPay dari BCA"
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  maxLength={300}
                  disabled={isSaving}
                  hint={`Opsional · ${note.length}/300`}
                />
              </div>

              {/* Error dari validasi form */}
              {error && (
                <div
                  className="rounded-[12px] px-3.5 py-2.5 text-sm text-[var(--negative)]"
                  style={{
                    background: "var(--negative-subtle)",
                    border: "1px solid color-mix(in srgb, var(--negative) 25%, transparent)",
                  }}
                >
                  {error}
                </div>
              )}
            </div>

            {/* Footer — tombol selalu visible di bawah */}
            <div className="flex gap-2.5 border-t border-[var(--border-subtle)] px-5 py-4 safe-area-bottom">
              <GlassButton type="button" variant="glass" size="md" fullWidth onClick={onClose}>
                Batal
              </GlassButton>
              <GlassButton
                type="submit"
                variant="primary"
                size="md"
                fullWidth
                disabled={!canProceed}
              >
                Lanjutkan →
              </GlassButton>
            </div>
          </form>
        )}

        {/* ── CONFIRM STEP ── */}
        {!isLoading && step === "confirm" && fromWallet && toWallet && (
          <>
            <div className="px-5 py-5 space-y-4 max-h-[65vh] overflow-y-auto overscroll-contain">

              {/* Ringkasan transfer */}
              <div
                className="rounded-[16px] p-4 space-y-3"
                style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}
              >
                {/* Dari */}
                <div className="flex items-center gap-3">
                  <WalletIcon icon={fromWallet.icon} color={fromWallet.color} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[var(--text-tertiary)]">Dari</p>
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {fromWallet.name}
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)] font-balance">
                      {fmt(fromWallet.balance)}{" "}
                      →{" "}
                      <span className={
                        fromAfter! < 0
                          ? "text-[var(--negative)] font-semibold"
                          : "text-[var(--text-primary)] font-semibold"
                      }>
                        {fmt(fromAfter!)}
                      </span>
                    </p>
                  </div>
                </div>

                {/* Panah + nominal */}
                <div className="flex items-center gap-3 pl-1">
                  <div className="flex flex-col items-center gap-1 w-9">
                    <div className="w-px h-3" style={{ background: "var(--border)" }} />
                    <svg className="h-3.5 w-3.5 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                    <div className="w-px h-3" style={{ background: "var(--border)" }} />
                  </div>
                  <div
                    className="flex-1 rounded-[12px] px-4 py-2.5 text-center"
                    style={{ background: "var(--accent-subtle)" }}
                  >
                    <p className="text-xs text-[var(--text-tertiary)]">Nominal transfer</p>
                    <p className="text-lg font-bold text-[var(--accent)] font-balance">{fmt(amount)}</p>
                  </div>
                </div>

                {/* Ke */}
                <div className="flex items-center gap-3">
                  <WalletIcon icon={toWallet.icon} color={toWallet.color} size="sm" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-[var(--text-tertiary)]">Ke</p>
                    <p className="text-sm font-semibold text-[var(--text-primary)] truncate">
                      {toWallet.name}
                    </p>
                    <p className="text-xs text-[var(--text-tertiary)] font-balance">
                      {fmt(toWallet.balance)}{" "}
                      →{" "}
                      <span className="text-[var(--positive)] font-semibold">
                        {fmt(toAfter!)}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Detail tambahan */}
              <div className="space-y-2 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[var(--text-tertiary)]">Tanggal</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {date
                      ? new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
                          day:   "numeric",
                          month: "long",
                          year:  "numeric",
                        })
                      : "—"}
                  </span>
                </div>
                {note.trim() && (
                  <div className="flex items-start justify-between gap-4">
                    <span className="text-[var(--text-tertiary)] shrink-0">Catatan</span>
                    <span className="font-medium text-[var(--text-primary)] text-right break-words max-w-[60%]">
                      {note.trim()}
                    </span>
                  </div>
                )}
              </div>

              {/* Peringatan saldo negatif */}
              {fromAfter !== null && fromAfter < 0 && (
                <div
                  className="rounded-[12px] px-3.5 py-2.5 text-sm text-[var(--negative)]"
                  style={{
                    background: "var(--negative-subtle)",
                    border: "1px solid color-mix(in srgb, var(--negative) 25%, transparent)",
                  }}
                >
                  Perhatian: saldo wallet asal akan menjadi negatif setelah transfer.
                </div>
              )}

              {/* Error dari backend */}
              {error && (
                <div
                  className="rounded-[12px] px-3.5 py-2.5 text-sm text-[var(--negative)]"
                  style={{
                    background: "var(--negative-subtle)",
                    border: "1px solid color-mix(in srgb, var(--negative) 25%, transparent)",
                  }}
                >
                  {error}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex gap-2.5 border-t border-[var(--border-subtle)] px-5 py-4 safe-area-bottom">
              <GlassButton
                type="button"
                variant="glass"
                size="md"
                fullWidth
                onClick={() => { setStep("form"); setError("") }}
                disabled={isSaving}
              >
                ← Ubah
              </GlassButton>
              <GlassButton
                type="button"
                variant="primary"
                size="md"
                fullWidth
                onClick={handleConfirm}
                loading={isSaving}
                disabled={isSaving}
              >
                Konfirmasi Transfer
              </GlassButton>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
