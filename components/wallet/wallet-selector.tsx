"use client"

import { useEffect, useState } from "react"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { WALLET_TYPE_LABELS } from "@/lib/wallet-config"
import type { WalletData } from "@/types/wallet"

interface WalletSelectorProps {
  value:    string | null      // walletId yang dipilih
  onChange: (id: string | null) => void
  type:     "income" | "expense"
  disabled?: boolean
}

export function WalletSelector({ value, onChange, type, disabled }: WalletSelectorProps) {
  const [wallets,  setWallets]  = useState<WalletData[]>([])
  const [isOpen,   setIsOpen]   = useState(false)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/wallet")
        if (res.ok) {
          const data = await res.json()
          setWallets(data.filter((w: WalletData) => w.status === "active"))
        }
      } catch {}
      finally { setIsLoading(false) }
    }
    void load()
  }, [])

  const selected = wallets.find(w => w.id === value) ?? null
  const label    = type === "income" ? "Masuk ke wallet" : "Keluar dari wallet"

  if (isLoading) {
    return (
      <div>
        <p className="text-xs font-semibold text-slate-600 mb-1.5">{label}</p>
        <div className="h-11 rounded-xl border border-slate-200 bg-slate-50 animate-pulse" />
      </div>
    )
  }

  if (wallets.length === 0) return null   // tidak tampil jika belum ada wallet

  return (
    <div className="relative">
      <p className="text-xs font-semibold text-slate-600 mb-1.5">{label}</p>

      {/* Trigger */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(v => !v)}
        className="w-full flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left transition-colors hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-100 disabled:opacity-50"
      >
        {selected ? (
          <>
            <WalletIcon icon={selected.icon} color={selected.color} size="sm" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-slate-900 truncate">{selected.name}</p>
              <p className="text-xs text-slate-400">{WALLET_TYPE_LABELS[selected.type]}</p>
            </div>
          </>
        ) : (
          <>
            <div className="h-8 w-8 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
              <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                  d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
            </div>
            <p className="text-sm text-slate-400 flex-1">Pilih wallet (opsional)</p>
          </>
        )}
        <svg className={`h-4 w-4 text-slate-400 transition-transform shrink-0 ${isOpen ? "rotate-180" : ""}`}
          fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setIsOpen(false)} />
          <div className="absolute left-0 right-0 top-full mt-1.5 z-20 rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
            {/* Opsi "tidak ada wallet" */}
            <button
              type="button"
              onClick={() => { onChange(null); setIsOpen(false) }}
              className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                !value ? "bg-slate-50" : ""
              }`}
            >
              <div className="h-8 w-8 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <p className="text-sm text-slate-500">Tanpa wallet</p>
              {!value && (
                <svg className="ml-auto h-4 w-4 text-slate-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </button>

            <div className="h-px bg-slate-100" />

            {wallets.map(w => (
              <button
                key={w.id}
                type="button"
                onClick={() => { onChange(w.id); setIsOpen(false) }}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 ${
                  value === w.id ? "bg-slate-50" : ""
                }`}
              >
                <WalletIcon icon={w.icon} color={w.color} size="sm" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{w.name}</p>
                  <p className="text-xs text-slate-400">{WALLET_TYPE_LABELS[w.type]}</p>
                </div>
                {value === w.id && (
                  <svg className="ml-auto h-4 w-4 text-slate-900 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
