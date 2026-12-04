"use client"

import { useState } from "react"
import { createWallet, updateWallet } from "@/lib/actions/wallet"
import { WALLET_COLORS, WALLET_ICONS, WALLET_TYPE_LABELS, DEFAULT_ICON, DEFAULT_COLOR } from "@/lib/wallet-config"
import { WalletIcon } from "@/components/wallet/wallet-icon"
import { GlassButton } from "@/components/ui/glass-button"
import { GlassInput, CurrencyInput } from "@/components/ui/glass-input"
import { cn } from "@/lib/cn"
import type { WalletData, WalletType } from "@/types/wallet"

interface WalletFormModalProps {
  wallet?:   WalletData | null
  onClose:   () => void
  onSuccess: () => void
}

const WALLET_TYPES: WalletType[] = ["cash", "bank", "e_wallet", "other"]

export function WalletFormModal({ wallet, onClose, onSuccess }: WalletFormModalProps) {
  const isEdit = !!wallet

  const [name,         setName]         = useState(wallet?.name  ?? "")
  const [type,         setType]         = useState<WalletType>(wallet?.type ?? "cash")
  const [icon,         setIcon]         = useState(wallet?.icon  ?? DEFAULT_ICON["cash"])
  const [color,        setColor]        = useState(wallet?.color ?? DEFAULT_COLOR["cash"])
  const [balanceRaw,   setBalanceRaw]   = useState("0")
  const [balanceDisp,  setBalanceDisp]  = useState("")
  const [error,        setError]        = useState("")
  const [isSaving,     setIsSaving]     = useState(false)
  const [tab,          setTab]          = useState<"basic" | "appearance">("basic")

  const handleTypeChange = (t: WalletType) => { setType(t); setIcon(DEFAULT_ICON[t]); setColor(DEFAULT_COLOR[t]) }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    if (!name.trim()) { setError("Nama wallet tidak boleh kosong"); return }
    setIsSaving(true)
    try {
      const r = isEdit && wallet
        ? await updateWallet(wallet.id, { name: name.trim(), type, icon, color })
        : await createWallet({ name: name.trim(), type, icon, color, initialBalance: Number(balanceRaw) || 0 })
      if (r.success) { onSuccess(); onClose() }
      else setError(r.error ?? "Terjadi kesalahan")
    } finally { setIsSaving(false) }
  }

  const tabCls = (active: boolean) => cn(
    "py-3 mr-5 text-xs font-semibold border-b-2 transition-colors",
    active ? "border-[var(--accent)] text-[var(--text-primary)]" : "border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
  )

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in" onClick={onClose} />

      <div
        className="relative w-full overflow-hidden rounded-t-[28px] sm:rounded-[28px] sm:max-w-md animate-bottom-sheet sm:animate-scale-in"
        style={{ background: "var(--bg-elevated)", border: "1px solid var(--border)", boxShadow: "var(--shadow-float-value)" }}
      >
        {/* Handle bar */}
        <div className="mx-auto mt-3 h-1 w-10 rounded-full sm:hidden" style={{ background: "var(--border-strong)" }} />

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-3">
            <WalletIcon icon={icon} color={color} size="sm" />
            <div>
              <p className="text-xs text-[var(--text-tertiary)]">{isEdit ? "Edit Wallet" : "Wallet Baru"}</p>
              <p className="text-sm font-semibold text-[var(--text-primary)] leading-tight">{name || "Nama wallet"}</p>
            </div>
          </div>
          <button onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-[10px] text-[var(--text-tertiary)] hover:bg-[var(--glass-bg-strong)] hover:text-[var(--text-primary)] transition-colors">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tab nav */}
        <div className="flex border-b border-[var(--border-subtle)] px-5">
          <button onClick={() => setTab("basic")} className={tabCls(tab === "basic")}>Informasi</button>
          <button onClick={() => setTab("appearance")} className={tabCls(tab === "appearance")}>Tampilan</button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="px-5 py-5 space-y-4 max-h-[60vh] overflow-y-auto overscroll-contain">

            {/* TAB: basic */}
            {tab === "basic" && (
              <>
                <GlassInput label="Nama Wallet" type="text" value={name} onChange={e => setName(e.target.value)}
                  placeholder="cth. BCA, GoPay, Cash Harian" maxLength={50} required />

                {/* Jenis */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-1.5">Jenis Wallet</p>
                  <div className="grid grid-cols-4 gap-2">
                    {WALLET_TYPES.map(t => (
                      <button key={t} type="button" onClick={() => handleTypeChange(t)}
                        className={cn(
                          "flex flex-col items-center rounded-[12px] border py-3 text-center transition-all press-effect",
                          type === t
                            ? "border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent)]"
                            : "border-[var(--border)] bg-[var(--glass-bg)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                        )}>
                        <span className="text-xs font-semibold leading-tight">{WALLET_TYPE_LABELS[t]}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Saldo awal */}
                {!isEdit && (
                  <CurrencyInput
                    label="Saldo Awal"
                    value={balanceDisp}
                    onChange={(raw, disp) => { setBalanceRaw(raw || "0"); setBalanceDisp(disp) }}
                    hint="Isi saldo yang sudah ada sekarang di wallet ini"
                  />
                )}
              </>
            )}

            {/* TAB: appearance */}
            {tab === "appearance" && (
              <>
                {/* Warna */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-2">Warna</p>
                  <div className="flex flex-wrap gap-2.5">
                    {WALLET_COLORS.map(c => (
                      <button key={c.hex} type="button" title={c.label} onClick={() => setColor(c.hex)}
                        className={cn("h-8 w-8 rounded-full transition-all press-effect",
                          color === c.hex && "ring-2 ring-offset-2 ring-[var(--text-primary)] scale-110")}
                        style={{ backgroundColor: c.hex }} />
                    ))}
                  </div>
                </div>

                {/* Ikon */}
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-secondary)] mb-2">Ikon</p>
                  <div className="grid grid-cols-4 gap-2">
                    {WALLET_ICONS.map(ic => (
                      <button key={ic.name} type="button" title={ic.label} onClick={() => setIcon(ic.name)}
                        className={cn(
                          "flex flex-col items-center rounded-[12px] border py-3 gap-1.5 transition-all press-effect",
                          icon === ic.name
                            ? "border-[var(--accent)] bg-[var(--accent-subtle)]"
                            : "border-[var(--border)] bg-[var(--glass-bg)] hover:border-[var(--border-strong)]"
                        )}>
                        <WalletIcon icon={ic.name} color={color} size="sm" />
                        <span className="text-[10px] text-[var(--text-tertiary)] leading-tight text-center">{ic.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Preview */}
                <div className="rounded-[14px] p-4" style={{ background: "var(--glass-bg-subtle)", border: "1px solid var(--border-subtle)" }}>
                  <p className="text-[11px] text-[var(--text-tertiary)] mb-3">Preview</p>
                  <div className="flex items-center gap-3">
                    <WalletIcon icon={icon} color={color} size="md" />
                    <div>
                      <p className="text-sm font-semibold text-[var(--text-primary)]">{name || "Nama Wallet"}</p>
                      <p className="text-xs text-[var(--text-tertiary)]">{WALLET_TYPE_LABELS[type]}</p>
                    </div>
                  </div>
                </div>
              </>
            )}

            {error && (
              <div className="rounded-[12px] px-3.5 py-2.5 text-sm text-[var(--negative)]"
                style={{ background: "var(--negative-subtle)", border: "1px solid color-mix(in srgb, var(--negative) 25%, transparent)" }}>
                {error}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex gap-2.5 border-t border-[var(--border-subtle)] px-5 py-4 safe-area-bottom">
            <GlassButton type="button" variant="glass" size="md" fullWidth onClick={onClose} disabled={isSaving}>
              Batal
            </GlassButton>
            <GlassButton type="submit" variant="primary" size="md" fullWidth loading={isSaving}>
              {isEdit ? "Simpan" : "Buat Wallet"}
            </GlassButton>
          </div>
        </form>
      </div>
    </div>
  )
}
