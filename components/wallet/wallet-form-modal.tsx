"use client"

import { useState } from "react"
import { createWallet, updateWallet } from "@/lib/actions/wallet"
import {
  WALLET_COLORS,
  WALLET_ICONS,
  WALLET_TYPE_LABELS,
  DEFAULT_ICON,
  DEFAULT_COLOR,
} from "@/lib/wallet-config"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import type { WalletData, WalletType } from "@/types/wallet"

interface WalletFormModalProps {
  wallet?:   WalletData | null   // null = create mode
  onClose:   () => void
  onSuccess: () => void
}

const WALLET_TYPES: WalletType[] = ["cash", "bank", "e_wallet", "other"]

function fmtNumber(val: string): string {
  const digits = val.replace(/\D/g, "")
  if (!digits) return ""
  return Number(digits).toLocaleString("id-ID")
}

export function WalletFormModal({ wallet, onClose, onSuccess }: WalletFormModalProps) {
  const isEdit = !!wallet

  const [name,    setName]    = useState(wallet?.name  ?? "")
  const [type,    setType]    = useState<WalletType>(wallet?.type  ?? "cash")
  const [icon,    setIcon]    = useState<string>(wallet?.icon  ?? DEFAULT_ICON["cash"])
  const [color,   setColor]   = useState<string>(wallet?.color ?? DEFAULT_COLOR["cash"])
  const [balance, setBalance] = useState(isEdit ? "" : "")
  const [balanceRaw, setBalanceRaw] = useState(isEdit ? "" : "0")
  const [error,   setError]   = useState("")
  const [isSaving, setIsSaving] = useState(false)
  const [tab, setTab] = useState<"basic" | "appearance">("basic")

  const handleTypeChange = (t: WalletType) => {
    setType(t)
    // Auto-set default icon dan color saat type berubah (hanya kalau belum dikustomisasi)
    setIcon(DEFAULT_ICON[t])
    setColor(DEFAULT_COLOR[t])
  }

  const handleBalanceInput = (val: string) => {
    const digits = val.replace(/\D/g, "")
    setBalanceRaw(digits || "0")
    setBalance(digits ? fmtNumber(val) : "")
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (!name.trim()) { setError("Nama wallet tidak boleh kosong"); return }

    setIsSaving(true)
    try {
      let result
      if (isEdit && wallet) {
        result = await updateWallet(wallet.id, { name: name.trim(), type, icon, color })
      } else {
        result = await createWallet({
          name:           name.trim(),
          type,
          icon,
          color,
          initialBalance: Number(balanceRaw) || 0,
        })
      }

      if (result.success) { onSuccess(); onClose() }
      else setError(result.error ?? "Terjadi kesalahan")
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full bg-white rounded-t-3xl sm:rounded-2xl sm:max-w-md overflow-hidden"
        style={{ boxShadow: "0 24px 64px -12px rgba(15,23,42,0.25)" }}>

        {/* Handle bar */}
        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-slate-200 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <WalletIcon icon={icon} color={color} size="sm" />
            <div>
              <p className="text-xs text-slate-400">{isEdit ? "Edit Wallet" : "Wallet Baru"}</p>
              <p className="text-sm font-semibold text-slate-900 leading-tight">
                {name || "Nama wallet"}
              </p>
            </div>
          </div>
          <button onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab nav */}
        <div className="flex border-b border-slate-100 px-5">
          {(["basic", "appearance"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`py-3 mr-5 text-xs font-semibold border-b-2 transition-colors ${
                tab === t
                  ? "border-slate-900 text-slate-900"
                  : "border-transparent text-slate-400 hover:text-slate-600"
              }`}>
              {t === "basic" ? "Informasi" : "Tampilan"}
            </button>
          ))}
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit}>
          <div className="px-5 py-5 space-y-4 max-h-[60vh] overflow-y-auto">

            {/* TAB: basic */}
            {tab === "basic" && (
              <>
                {/* Nama */}
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1.5 block">
                    Nama Wallet <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="cth. BCA, GoPay, Cash Harian"
                    maxLength={50}
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
                  />
                </div>

                {/* Jenis */}
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-1.5 block">
                    Jenis Wallet
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {WALLET_TYPES.map(t => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => handleTypeChange(t)}
                        className={`flex flex-col items-center rounded-xl border py-3 text-center transition-all ${
                          type === t
                            ? "border-slate-900 bg-slate-900 text-white"
                            : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-xs font-semibold leading-tight">
                          {WALLET_TYPE_LABELS[t]}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Saldo awal (hanya create) */}
                {!isEdit && (
                  <div>
                    <label className="text-xs font-semibold text-slate-600 mb-1.5 block">
                      Saldo Awal
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-medium text-slate-400">
                        Rp
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={balance}
                        onChange={e => handleBalanceInput(e.target.value)}
                        placeholder="0"
                        className="w-full rounded-xl border border-slate-200 pl-9 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-100"
                      />
                    </div>
                    <p className="mt-1 text-[11px] text-slate-400">
                      Isi saldo yang sudah ada sekarang di wallet ini
                    </p>
                  </div>
                )}
              </>
            )}

            {/* TAB: appearance */}
            {tab === "appearance" && (
              <>
                {/* Pilih warna */}
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-2 block">
                    Warna
                  </label>
                  <div className="flex flex-wrap gap-2.5">
                    {WALLET_COLORS.map(c => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.label}
                        onClick={() => setColor(c.hex)}
                        className={`h-8 w-8 rounded-full transition-all ${
                          color === c.hex
                            ? "ring-2 ring-offset-2 ring-slate-900 scale-110"
                            : "hover:scale-105"
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                  </div>
                </div>

                {/* Pilih ikon */}
                <div>
                  <label className="text-xs font-semibold text-slate-600 mb-2 block">
                    Ikon
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {WALLET_ICONS.map(ic => (
                      <button
                        key={ic.name}
                        type="button"
                        title={ic.label}
                        onClick={() => setIcon(ic.name)}
                        className={`flex flex-col items-center rounded-xl border py-3 gap-1.5 transition-all ${
                          icon === ic.name
                            ? "border-slate-900 bg-slate-50"
                            : "border-slate-200 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <WalletIcon
                          icon={ic.name}
                          color={color}
                          size="sm"
                        />
                        <span className="text-[10px] text-slate-500 leading-tight text-center">
                          {ic.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preview */}
                <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
                  <p className="text-[11px] text-slate-400 mb-3">Preview</p>
                  <div className="flex items-center gap-3">
                    <WalletIcon icon={icon} color={color} size="md" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {name || "Nama Wallet"}
                      </p>
                      <p className="text-xs text-slate-400">
                        {WALLET_TYPE_LABELS[type]}
                      </p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {error && (
              <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-2.5 border-t border-slate-100 px-5 py-4">
            <button type="button" onClick={onClose}
              className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
              Batal
            </button>
            <button type="submit" disabled={isSaving}
              className="flex-1 rounded-xl bg-slate-900 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 transition-colors disabled:opacity-40 flex items-center justify-center gap-2">
              {isSaving ? (
                <>
                  <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
                  Menyimpan...
                </>
              ) : isEdit ? "Simpan Perubahan" : "Buat Wallet"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
