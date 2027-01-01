"use client"

import { useMemo, useState, useRef, useCallback } from "react"
import { FilterChips } from "@/components/ui/filter-chips"

interface CashflowLineChartProps {
  balanceData: Array<{ date: string; label: string; balance: number }>
}

type TimeRange = "1week" | "1month" | "3months" | "alltime"

const W = 760, H = 240
const PAD = { top: 16, right: 8, bottom: 36, left: 8 }
const CW = W - PAD.left - PAD.right
const CH = H - PAD.top - PAD.bottom

function fmtCompact(n: number) {
  const abs = Math.abs(n)
  const sign = n < 0 ? "−" : ""
  if (abs >= 1_000_000) return `${sign}Rp ${(abs / 1_000_000).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`
  if (abs >= 1_000)     return `${sign}Rp ${(abs / 1_000).toLocaleString("id-ID", { maximumFractionDigits: 0 })} rb`
  return `${sign}Rp ${abs.toLocaleString("id-ID")}`
}

function fmtFull(n: number) {
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(n)
}

const FILTERS: { value: TimeRange; label: string }[] = [
  { value: "1week",   label: "1M" },
  { value: "1month",  label: "1B" },
  { value: "3months", label: "3B" },
  { value: "alltime", label: "Semua" },
]

export function CashflowLineChart({ balanceData }: CashflowLineChartProps) {
  const [range,  setRange]  = useState<TimeRange>("1month")
  const [hoverIdx, setHoverIdx] = useState<number | null>(null)
  const svgRef = useRef<SVGSVGElement>(null)

  const filtered = useMemo(() => {
    if (!balanceData.length) return []
    if (range === "alltime") return balanceData
    const days = range === "1week" ? 7 : range === "1month" ? 30 : 90
    const latest = new Date(`${balanceData[balanceData.length - 1].date}T00:00:00Z`)
    const cutoff = new Date(latest)
    cutoff.setUTCDate(cutoff.getUTCDate() - (days - 1))
    const key = cutoff.toISOString().slice(0, 10)
    const inRange = balanceData.filter(p => p.date >= key)
    let prev: (typeof balanceData)[number] | undefined
    for (const p of balanceData) { if (p.date >= key) break; prev = p }
    return prev ? [prev, ...inRange] : inRange
  }, [balanceData, range])

  const sampled = useMemo(() => {
    if (filtered.length <= 140) return filtered
    const step = Math.ceil((filtered.length - 1) / 139)
    const s = filtered.filter((_, i) => i % step === 0)
    if (s[s.length - 1]?.date !== filtered[filtered.length - 1].date) s.push(filtered[filtered.length - 1])
    return s
  }, [filtered])

  const { linePath, areaPath, points, chartMin, chartRange } = useMemo(() => {
    if (!sampled.length) return { linePath: "", areaPath: "", points: [], chartMin: 0, chartRange: 1 }
    const minV = Math.min(0, ...sampled.map(p => p.balance))
    const maxV = Math.max(0, ...sampled.map(p => p.balance))
    const range = maxV - minV
    const pad   = range > 0 ? range * 0.12 : Math.max(Math.abs(maxV) * 0.1, 1000)
    const cMin  = minV - pad
    const cMax  = maxV + pad
    const cRange = cMax - cMin || 1
    const xFor = (i: number) => PAD.left + (sampled.length <= 1 ? CW / 2 : (i / (sampled.length - 1)) * CW)
    const yFor = (v: number) => PAD.top + CH - ((v - cMin) / cRange) * CH
    const pts = sampled.map((p, i) => ({ x: xFor(i), y: yFor(p.balance), ...p }))
    // Smooth bezier
    let line = `M ${pts[0].x} ${pts[0].y}`
    for (let i = 1; i < pts.length; i++) {
      const cp1x = pts[i-1].x + (pts[i].x - pts[i-1].x) * 0.5
      const cp2x = pts[i].x   - (pts[i].x - pts[i-1].x) * 0.5
      line += ` C ${cp1x} ${pts[i-1].y} ${cp2x} ${pts[i].y} ${pts[i].x} ${pts[i].y}`
    }
    const area = `${line} L ${pts[pts.length-1].x} ${PAD.top + CH} L ${pts[0].x} ${PAD.top + CH} Z`
    return { linePath: line, areaPath: area, points: pts, chartMin: cMin, chartRange: cRange }
  }, [sampled])

  const handlePointerMove = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (!points.length) return
    const rect = svgRef.current?.getBoundingClientRect()
    if (!rect) return
    const svgX = ((e.clientX - rect.left) / rect.width) * W
    let nearest = 0, minD = Infinity
    for (let i = 0; i < points.length; i++) {
      const d = Math.abs(points[i].x - svgX)
      if (d < minD) { minD = d; nearest = i }
    }
    setHoverIdx(nearest)
  }, [points])

  const hovered = hoverIdx !== null ? points[hoverIdx] : null
  const isPositiveBalance = (hovered?.balance ?? 0) >= 0

  return (
    <section className="glass-card glass-shimmer glass-inset overflow-hidden rounded-[24px]">
      <div className="px-5 pt-5 pb-4 sm:px-6"
        style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[var(--text-tertiary)]">
              {hovered ? hovered.label : "Pergerakan Saldo"}
            </p>
            <p className={`mt-1 text-2xl font-bold tracking-tight sm:text-3xl font-balance ${
              hovered
                ? isPositiveBalance ? "text-[var(--positive)]" : "text-[var(--negative)]"
                : "text-[var(--text-primary)]"
            }`}>
              {hovered ? fmtFull(hovered.balance) : (sampled.length ? fmtFull(sampled[sampled.length - 1].balance) : "—")}
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
              {hovered ? "Saldo kumulatif" : "Saldo terkini"}
            </p>
          </div>
          <FilterChips chips={FILTERS} value={range} onChange={v => { setRange(v); setHoverIdx(null) }} />
        </div>
      </div>

      {/* Chart */}
      <div className="px-2 pb-4 sm:px-3">
        {sampled.length > 1 ? (
          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="Grafik pergerakan saldo kumulatif"
            className="block h-auto w-full touch-none select-none overflow-visible"
            onPointerMove={handlePointerMove}
            onPointerLeave={() => setHoverIdx(null)}
          >
            <defs>
              <linearGradient id="lgBalance" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="var(--positive)" stopOpacity="0.22" />
                <stop offset="100%" stopColor="var(--positive)" stopOpacity="0" />
              </linearGradient>
            </defs>

            {/* Grid lines */}
            {[0, 1, 2, 3].map(tick => {
              const v = chartMin + (chartRange / 3) * tick
              const y = PAD.top + CH - ((v - chartMin) / chartRange) * CH
              return (
                <line key={tick} x1={PAD.left} x2={W - PAD.right} y1={y} y2={y}
                  stroke="var(--border-subtle)" strokeDasharray="4 6" />
              )
            })}

            {/* Area fill */}
            {areaPath && <path d={areaPath} fill="url(#lgBalance)" />}

            {/* Line */}
            <path d={linePath} fill="none" stroke="var(--positive)" strokeWidth="2.5"
              strokeLinecap="round" strokeLinejoin="round" />

            {/* X-axis labels */}
            {(() => {
              const count = Math.min(5, points.length)
              const step  = Math.floor((points.length - 1) / (count - 1)) || 1
              return Array.from({ length: count }, (_, i) => Math.min(i * step, points.length - 1))
                .map(i => {
                  const p = points[i]
                  const lbl = new Date(`${p.date}T12:00:00Z`).toLocaleDateString("id-ID", { day: "numeric", month: "short" })
                  return (
                    <text key={p.date} x={p.x} y={H - 4} textAnchor="middle"
                      fontSize="11" fill="var(--text-tertiary)" fontFamily="inherit">
                      {lbl}
                    </text>
                  )
                })
            })()}

            {/* Hover crosshair */}
            {hovered && (
              <g>
                <line x1={hovered.x} x2={hovered.x} y1={PAD.top} y2={PAD.top + CH}
                  stroke="var(--border-strong)" strokeWidth="1" strokeDasharray="3 4" />
                <circle cx={hovered.x} cy={hovered.y} r="5"
                  fill="var(--positive)" stroke="var(--bg-base)" strokeWidth="2.5" />
                <circle cx={hovered.x} cy={hovered.y} r="9"
                  fill="var(--positive)" fillOpacity="0.2" />
              </g>
            )}
          </svg>
        ) : (
          <div className="flex h-40 items-center justify-center rounded-[20px] bg-[var(--glass-bg-subtle)]">
            <p className="text-sm text-[var(--text-tertiary)]">
              {!sampled.length ? "Belum ada data transaksi" : "Tambah lebih banyak transaksi untuk melihat grafik"}
            </p>
          </div>
        )}
      </div>
    </section>
  )
}
