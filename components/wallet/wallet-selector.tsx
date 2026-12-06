"use client"

import { useEffect, useState, useCallback, useRef } from "react"
import { createPortal } from "react-dom"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { WALLET_TYPE_LABELS } from "@/lib/wallet-config"
import { cn } from "@/lib/cn"
import type { WalletWithBalance } from "@/types/wallet"

interface WalletSelectorProps {
  value:            string | null
  onChange:         (id: string | null) => void
  type:             "income" | "expense"
  requiredAmount?:  number
  disabled?:        boolean
  onBalanceChange?: (balance: number | null) => void
}

function fmtBalance(n: number) {
  if (n >= 1_000_000) return "Rp\u00a0" + (n / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (n >= 1_000)     return "Rp\u00a0" + (n / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(n)
}

export function WalletSelector({
  value,
  onChange,
  type,
  requiredAmount,
  disabled,
  onBalanceChange,
}: WalletSelectorProps) {
  const [wallets,   setWallets]   = useState<WalletWithBalance[]>([])
  const [isOpen,    setIsOpen]    = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [mounted,   setMounted]   = useState(false)

  /*
   * dropdownStyle menyimpan posisi dropdown yang dihitung dari posisi trigger.
   * Ini diperlukan karena dropdown dirender via portal (di luar DOM hierarchy
   * modal) agar tidak terpotong oleh overflow-y-auto dari GlassModal.
   */
  const [dropdownStyle, setDropdownStyle] = useState<{
    top?:    number
    bottom?: number
    left:    number
    width:   number
  }>({ left: 0, width: 0 })

  const triggerRef = useRef<HTMLButtonElement>(null)

  /* Portal butuh document — pastikan sudah mount di client */
  useEffect(() => { setMounted(true) }, [])

  const loadWallets = useCallback(async () => {
    try {
      const res = await fetch("/api/wallet")
      if (res.ok) {
        const data: WalletWithBalance[] = await res.json()
        setWallets(data.filter(w => w.status === "active"))
      }
    } catch {}
    finally { setIsLoading(false) }
  }, [])

  useEffect(() => { void loadWallets() }, [loadWallets])

  /* Notify parent saldo berubah */
  useEffect(() => {
    if (!onBalanceChange) return
    const sel = wallets.find(w => w.id === value)
    onBalanceChange(sel ? sel.balance : null)
  }, [value, wallets, onBalanceChange])

  /* Hitung posisi dropdown saat dibuka */
  const openDropdown = () => {
    if (!triggerRef.current) return
    const rect   = triggerRef.current.getBoundingClientRect()
    const vp     = window.innerHeight
    const spaceBelow = vp - rect.bottom
    const spaceAbove = rect.top
    const dropH  = Math.min(260, wallets.length * 60 + 60) // estimasi tinggi dropdown

    if (spaceBelow >= dropH || spaceBelow >= spaceAbove) {
      /* Buka ke bawah */
      setDropdownStyle({
        top:   rect.bottom + 6,
        left:  rect.left,
        width: rect.width,
      })
    } else {
      /* Tidak cukup ruang ke bawah — buka ke atas */
      setDropdownStyle({
        bottom: vp - rect.top + 6,
        left:   rect.left,
        width:  rect.width,
      })
    }
    setIsOpen(true)
  }

  /* Tutup dropdown saat scroll / resize */
  useEffect(() => {
    if (!isOpen) return
    const close = () => setIsOpen(false)
    window.addEventListener("scroll",  close, true)
    window.addEventListener("resize",  close)
    return () => {
      window.removeEventListener("scroll", close, true)
      window.removeEventListener("resize", close)
    }
  }, [isOpen])

  const selected  = wallets.find(w => w.id === value) ?? null
  const isExpense = type === "expense"
  const label     = isExpense ? "Keluar dari wallet" : "Masuk ke wallet"

  const insufficient = isExpense &&
    selected !== null &&
    requiredAmount !== undefined &&
    requiredAmount > 0 &&
    selected.balance < requiredAmount

  if (isLoading) {
    return (
      <div className="space-y-1.5">
        <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)]">{label}</p>
        <div className="h-11 rounded-[12px] animate-pulse" style={{ background: "var(--glass-bg-strong)" }} />
      </div>
    )
  }

  if (!wallets.length) return null

  /* ── Dropdown content — dirender via portal ── */
  const dropdownContent = isOpen && mounted && createPortal(
    <>
      {/* Invisible overlay untuk menutup dropdown saat klik di luar */}
      <div
        className="fixed inset-0"
        style={{ zIndex: 9998 }}
        onClick={() => setIsOpen(false)}
      />

      {/* Dropdown list */}
      <div
        className="fixed overflow-hidden rounded-[16px] animate-slide-down"
        style={{
          zIndex:     9999,
          left:       dropdownStyle.left,
          width:      dropdownStyle.width,
          ...(dropdownStyle.top    !== undefined && { top:    dropdownStyle.top    }),
          ...(dropdownStyle.bottom !== undefined && { bottom: dropdownStyle.bottom }),
          background: "var(--bg-elevated)",
          border:     "1px solid var(--border)",
          boxShadow:  "var(--shadow-float-value)",
          maxHeight:  "260px",
          overflowY:  "auto",
        }}
      >
        {/* Tanpa wallet */}
        <button
          type="button"
          onClick={() => { onChange(null); setIsOpen(false) }}
          className={cn(
            "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
            "hover:bg-[var(--glass-bg)]",
            !value && "bg-[var(--glass-bg-subtle)]"
          )}
        >
          <div
            className="h-9 w-9 rounded-[10px] flex items-center justify-center shrink-0"
            style={{ background: "var(--glass-bg-strong)" }}
          >
            <svg className="h-4 w-4 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">Tanpa wallet</p>
          {!value && (
            <svg className="ml-auto h-4 w-4 text-[var(--accent)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          )}
        </button>

        <div className="h-px mx-2" style={{ background: "var(--border-subtle)" }} />

        {wallets.map(w => {
          const wouldBeInsufficient = isExpense &&
            requiredAmount !== undefined &&
            requiredAmount > 0 &&
            w.balance < requiredAmount

          return (
            <button
              key={w.id}
              type="button"
              onClick={() => { onChange(w.id); setIsOpen(false) }}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 text-left transition-colors",
                "hover:bg-[var(--glass-bg)]",
                value === w.id && "bg-[var(--glass-bg-subtle)]"
              )}
            >
              <WalletIcon icon={w.icon} color={w.color} size="sm" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-[var(--text-primary)] truncate">{w.name}</p>
                <div className="flex items-center gap-2 mt-0.5">
                  <p className="text-xs text-[var(--text-tertiary)]">{WALLET_TYPE_LABELS[w.type]}</p>
                  <span className="text-[10px] text-[var(--border-strong)]">·</span>
                  <p className={cn(
                    "text-xs font-semibold font-balance",
                    wouldBeInsufficient ? "text-[var(--negative)]" : "text-[var(--text-secondary)]"
                  )}>
                    {fmtBalance(w.balance)}
                  </p>
                  {wouldBeInsufficient && (
                    <span className="text-[10px] text-[var(--negative)]">— tidak cukup</span>
                  )}
                </div>
              </div>
              {value === w.id && (
                <svg className="ml-auto h-4 w-4 text-[var(--accent)] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>
          )
        })}
      </div>
    </>,
    document.body
  )

  return (
    <div className="relative">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-1.5">
        {label}
      </p>

      {/* Trigger button */}
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={openDropdown}
        className={cn(
          "w-full flex items-center gap-3 rounded-[12px] border px-3.5 py-2.5 text-left",
          "bg-[var(--glass-bg)] transition-all duration-150",
          "focus:outline-none focus:ring-2",
          disabled && "opacity-50 cursor-not-allowed",
          insufficient
            ? "border-[var(--negative)] focus:ring-[var(--negative-subtle)]"
            : "border-[var(--border)] hover:border-[var(--border-strong)] hover:bg-[var(--glass-bg-strong)] focus:ring-[var(--accent-subtle)] focus:border-[var(--accent)]"
        )}
      >
        {selected ? (
          <>
            <WalletIcon icon={selected.icon} color={selected.color} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-[var(--text-primary)] truncate">{selected.name}</p>
              <div className="flex items-center gap-2 mt-0.5">
                <p className="text-xs text-[var(--text-tertiary)]">{WALLET_TYPE_LABELS[selected.type]}</p>
                <span className="text-[10px] text-[var(--border-strong)]">·</span>
                <p className={cn(
                  "text-xs font-semibold font-balance",
                  insufficient ? "text-[var(--negative)]" : "text-[var(--text-secondary)]"
                )}>
                  {fmtBalance(selected.balance)}
                </p>
              </div>
            </div>
          </>
        ) : (
          <>
            <div className="h-9 w-9 rounded-[10px] flex items-center justify-center shrink-0"
              style={{ background: "var(--glass-bg-strong)" }}>
              <svg className="h-4 w-4 text-[var(--text-tertiary)]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <p className="text-sm text-[var(--text-tertiary)] flex-1">
              Pilih wallet {isExpense ? "(wajib untuk catat pengeluaran)" : "(opsional)"}
            </p>
          </>
        )}
        <svg
          className={cn("h-4 w-4 text-[var(--text-tertiary)] transition-transform shrink-0", isOpen && "rotate-180")}
          fill="none" stroke="currentColor" viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Warning saldo tidak cukup */}
      {insufficient && (
        <p className="mt-1 text-xs text-[var(--negative)]">
          Saldo tidak cukup. Tersedia {fmtBalance(selected!.balance)}.
        </p>
      )}

      {/* Portal dropdown */}
      {dropdownContent}
    </div>
  )
}
