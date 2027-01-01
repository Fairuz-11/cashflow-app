"use client"

import { cn } from "@/lib/cn"

interface HeroCardProps {
  balance:          number
  changePercent:    string
  expenseThisWeek?: number
  expenseToday?:    number
  incomeThisWeek?:  number
}

function fmt(n: number) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency", currency: "IDR",
    minimumFractionDigits: 0, maximumFractionDigits: 0,
  }).format(n)
}

function fmtShort(n: number) {
  const abs = Math.abs(n)
  if (abs >= 1_000_000) return "Rp\u00a0" + (abs / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + "\u00a0jt"
  if (abs >= 1_000)     return "Rp\u00a0" + (abs / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 }) + "\u00a0rb"
  return fmt(n)
}

export function HeroCard({
  balance,
  changePercent,
  expenseThisWeek = 0,
  expenseToday    = 0,
  incomeThisWeek  = 0,
}: HeroCardProps) {
  const pct        = Number.parseFloat(changePercent) || 0
  const isPositive = pct >= 0

  // Label pendek untuk mobile 3-col agar tidak wrap
  const stats = [
    { label: "Keluar minggu ini", labelMobile: "Minggu ini",  value: fmtShort(expenseThisWeek), positive: false },
    { label: "Keluar hari ini",   labelMobile: "Hari ini",    value: fmtShort(expenseToday),    positive: false },
    { label: "Masuk minggu ini",  labelMobile: "Pemasukan",   value: fmtShort(incomeThisWeek),  positive: true  },
  ]

  // Balance negatif → teks merah, positif → teks putih
  const balanceColor = balance >= 0 ? "text-white" : "text-red-300"
  const balanceShadow = balance >= 0
    ? "0 2px 32px rgba(59,130,246,0.3)"
    : "0 2px 32px rgba(239,68,68,0.25)"

  return (
    <section
      aria-label="Saldo dan statistik keuangan"
      className="relative overflow-hidden rounded-[28px] glass-noise"
      style={{
        /* Base: dark navy gradient */
        background: "linear-gradient(145deg, #0c0c1e 0%, #0d1a42 50%, #0a1232 100%)",
        /* Backdrop blur agar ambient light di baliknya terlihat melalui kaca */
        backdropFilter: "blur(32px) saturate(180%)",
        WebkitBackdropFilter: "blur(32px) saturate(180%)",
        boxShadow: "0 24px 80px rgba(0,0,0,0.65), 0 1px 0 rgba(255,255,255,0.14) inset, 0 -1px 0 rgba(0,0,0,0.5) inset",
        border: "1px solid rgba(255,255,255,0.12)",
      }}
    >
      {/* Glass overlay — specular highlight dari sudut kiri atas */}
      <div
        className="pointer-events-none absolute inset-0 rounded-[28px]"
        style={{
          background: "linear-gradient(150deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.03) 35%, transparent 65%)",
          borderTop: "1px solid rgba(255,255,255,0.18)",
          borderLeft: "1px solid rgba(255,255,255,0.08)",
        }}
        aria-hidden="true"
      />

      {/* Ambient glow — biru atau merah */}
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full"
        style={{
          background: balance >= 0
            ? "radial-gradient(circle, rgba(59,130,246,0.35) 0%, transparent 60%)"
            : "radial-gradient(circle, rgba(239,68,68,0.28) 0%, transparent 60%)",
          filter: "blur(2px)",
        }}
        aria-hidden="true"
      />
      {/* Secondary glow bottom-left — violet */}
      <div
        className="pointer-events-none absolute -left-12 -bottom-12 h-56 w-56 rounded-full"
        style={{
          background: "radial-gradient(circle, rgba(139,92,246,0.18) 0%, transparent 70%)",
          filter: "blur(1px)",
        }}
        aria-hidden="true"
      />

      {/* Dot grid */}
      <div
        className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-[0.04]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
          maskImage: "radial-gradient(ellipse 60% 70% at 85% 20%, black 20%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 60% 70% at 85% 20%, black 20%, transparent 100%)",
        }}
        aria-hidden="true"
      />

      <div className="relative flex flex-col lg:flex-row lg:items-stretch">
        {/* ── LEFT — saldo utama ── */}
        <div className="flex-1 px-6 py-7 sm:px-8 sm:py-8">
          {/* Label */}
          <div className="mb-3 flex items-center gap-2">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                background: balance >= 0 ? "#60a5fa" : "#f87171",
                boxShadow: balance >= 0
                  ? "0 0 6px rgba(96,165,250,0.8)"
                  : "0 0 6px rgba(248,113,113,0.8)",
              }}
              aria-hidden="true"
            />
            <p className="text-[10px] font-semibold uppercase tracking-[0.20em] text-white/40">
              Saldo Tersedia
            </p>
          </div>

          {/* Balance */}
          <p className="mb-1 text-[11px] text-white/30">Total saldo bersih</p>
          <h2
            className={cn("text-balance-hero break-long-content", balanceColor)}
            style={{ textShadow: balanceShadow }}
          >
            {fmt(balance)}
          </h2>

          {/* % indicator */}
          <div className="mt-4 flex items-center gap-3">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold",
                isPositive ? "text-emerald-300" : "text-red-300"
              )}
              style={{
                background: isPositive ? "rgba(16,185,129,0.14)" : "rgba(239,68,68,0.14)",
                border: `1px solid ${isPositive ? "rgba(16,185,129,0.28)" : "rgba(239,68,68,0.28)"}`,
                boxShadow: isPositive
                  ? "0 1px 8px rgba(16,185,129,0.12)"
                  : "0 1px 8px rgba(239,68,68,0.10)",
              }}
            >
              <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5}
                  d={isPositive ? "M5 10l7-7m0 0l7 7m-7-7v18" : "M19 14l-7 7m0 0l-7-7m7 7V3"} />
              </svg>
              {Math.abs(pct).toFixed(1)}%
            </span>
            <span className="text-xs text-white/30">dari total pemasukan tersimpan</span>
          </div>
        </div>

        {/* Divider desktop — glass effect */}
        <div
          className="hidden lg:block w-px"
          style={{ background: "linear-gradient(180deg, transparent 0%, rgba(255,255,255,0.10) 20%, rgba(255,255,255,0.10) 80%, transparent 100%)" }}
          aria-hidden="true"
        />

        {/* ── RIGHT — 3 stats ── */}
        <div className="px-6 pb-6 pt-0 sm:px-8 lg:w-64 lg:flex lg:flex-col lg:justify-center lg:py-8">
          {/* Mobile: 3 cols */}
          <div className="grid grid-cols-3 gap-2 lg:hidden">
            {stats.map(s => (
              <div key={s.label}
                className="rounded-[14px] px-2.5 py-3"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.09)",
                  boxShadow: "0 1px 0 rgba(255,255,255,0.06) inset",
                }}>
                <p className="mb-1.5 text-[9px] font-medium text-white/35 leading-snug">{s.labelMobile}</p>
                <p className={cn(
                  "text-sm font-semibold tracking-tight break-long-content",
                  s.positive ? "text-emerald-400" : "text-white/85"
                )}>
                  {s.value}
                </p>
              </div>
            ))}
          </div>

          {/* Desktop: stack vertical */}
          <div className="hidden lg:flex lg:flex-col lg:gap-0">
            {stats.map((s, i) => (
              <div key={s.label}>
                <div className="py-4">
                  <p className="mb-1 text-[11px] text-white/35">{s.label}</p>
                  <p className={cn(
                    "text-lg font-semibold tracking-tight",
                    s.positive ? "text-emerald-400" : "text-white/85"
                  )}>
                    {s.value}
                  </p>
                </div>
                {i < stats.length - 1 && (
                  <div className="h-px" style={{ background: "rgba(255,255,255,0.07)" }} aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
