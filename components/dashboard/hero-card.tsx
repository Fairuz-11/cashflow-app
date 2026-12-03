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

  const stats = [
    { label: "Keluar minggu ini", value: fmtShort(expenseThisWeek), positive: false },
    { label: "Keluar hari ini",   value: fmtShort(expenseToday),    positive: false },
    { label: "Masuk minggu ini",  value: fmtShort(incomeThisWeek),  positive: true  },
  ]

  return (
    <section
      className="relative overflow-hidden rounded-[28px] glass-noise glass-shimmer"
      style={{
        background: "linear-gradient(135deg, #0a0a14 0%, #0d1a3a 50%, #0a1428 100%)",
        boxShadow: "0 24px 64px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.08) inset",
      }}
    >
      {/* Blue glow top-right */}
      <div
        className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(59,130,246,0.22) 0%, transparent 65%)" }}
        aria-hidden="true"
      />
      {/* Dot grid */}
      <div
        className="pointer-events-none absolute right-0 top-0 h-full w-1/2 opacity-[0.05]"
        style={{
          backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
          backgroundSize: "20px 20px",
          maskImage: "radial-gradient(ellipse 70% 80% at 85% 20%, black 20%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 70% 80% at 85% 20%, black 20%, transparent 100%)",
        }}
        aria-hidden="true"
      />

      <div className="relative flex flex-col lg:flex-row lg:items-stretch">
        {/* ── LEFT — saldo utama ── */}
        <div className="flex-1 px-6 py-7 sm:px-8 sm:py-8">
          {/* Label */}
          <div className="mb-5 inline-flex items-center gap-2 rounded-full px-3 py-1.5"
            style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.09)" }}>
            <span
              className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse"
              style={{ boxShadow: "0 0 6px rgba(96,165,250,0.9)" }}
            />
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-blue-300/80">
              Saldo Tersedia
            </p>
          </div>

          {/* Balance */}
          <p className="mb-1.5 text-xs text-white/30">Total saldo bersih</p>
          <h2
            className="text-balance-hero text-white break-long-content"
            style={{ textShadow: "0 2px 32px rgba(59,130,246,0.3)" }}
          >
            {fmt(balance)}
          </h2>

          {/* % indicator */}
          <div className="mt-5 flex items-center gap-3">
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold",
                isPositive ? "text-emerald-300" : "text-red-300"
              )}
              style={{
                background: isPositive ? "rgba(16,185,129,0.15)" : "rgba(239,68,68,0.15)",
                border: `1px solid ${isPositive ? "rgba(16,185,129,0.25)" : "rgba(239,68,68,0.25)"}`,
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

        {/* Divider */}
        <div className="hidden lg:block w-px" style={{ background: "rgba(255,255,255,0.07)" }} aria-hidden="true" />

        {/* ── RIGHT — 3 stats ── */}
        <div className="px-6 pb-6 pt-0 sm:px-8 lg:w-64 lg:flex lg:flex-col lg:justify-center lg:py-8">
          {/* Mobile: 3 cols */}
          <div className="grid grid-cols-3 gap-2 lg:hidden">
            {stats.map(s => (
              <div key={s.label}
                className="rounded-[14px] px-3 py-3"
                style={{ background: "rgba(255,255,255,0.055)", border: "1px solid rgba(255,255,255,0.07)" }}>
                <p className="mb-1 text-[10px] font-medium text-white/35 leading-tight">{s.label}</p>
                <p className={cn(
                  "text-sm font-semibold tracking-tight",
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
                  <div className="h-px" style={{ background: "rgba(255,255,255,0.06)" }} aria-hidden="true" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
