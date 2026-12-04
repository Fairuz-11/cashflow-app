"use client"

import { useMemo } from "react"
import { cn } from "@/lib/cn"
import type { ChallengeWithStats, DayStatus } from "@/types/challenge"

interface ChallengeCalendarProps {
  challenge:  ChallengeWithStats
  onDayClick: (date: Date, currentStatus: DayStatus | null) => void
  disabled?:  boolean
}

const STATUS_CFG: Record<DayStatus, { bg: string; text: string; icon: string }> = {
  success: {
    bg:   "var(--positive)",
    text: "#fff",
    icon: "M5 13l4 4L19 7",
  },
  fail: {
    bg:   "var(--negative)",
    text: "#fff",
    icon: "M6 18L18 6M6 6l12 12",
  },
  skipped: {
    bg:   "var(--glass-bg-strong)",
    text: "var(--text-tertiary)",
    icon: "M20 12H4",
  },
}

export function ChallengeCalendar({ challenge, onDayClick, disabled }: ChallengeCalendarProps) {
  const { days, startDate, durationDays } = challenge

  const dayMap = useMemo(() => {
    const m = new Map<string, DayStatus>()
    for (const d of (days ?? [])) m.set(new Date(d.date).toISOString().slice(0, 10), d.status as DayStatus)
    return m
  }, [days])

  const allDays = useMemo(() => {
    const result: { date: Date; key: string }[] = []
    const start = new Date(startDate)
    start.setHours(0, 0, 0, 0)
    for (let i = 0; i < durationDays; i++) {
      const d = new Date(start)
      d.setDate(d.getDate() + i)
      result.push({ date: d, key: d.toISOString().slice(0, 10) })
    }
    return result
  }, [startDate, durationDays])

  const today = new Date()
  today.setHours(0, 0, 0, 0)

  const weeks: (typeof allDays)[] = []
  for (let i = 0; i < allDays.length; i += 7) weeks.push(allDays.slice(i, i + 7))

  const weekLabels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]

  return (
    <div className="space-y-4">
      {weeks.map((week, wi) => (
        <div key={wi}>
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)] mb-2">
            Minggu {wi + 1}
          </p>
          <div className="grid grid-cols-7 gap-1 mb-1">
            {week.map((_, di) => (
              <p key={di} className="text-center text-[10px] text-[var(--text-tertiary)] font-medium">
                {weekLabels[di % 7]}
              </p>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {week.map(({ date, key }) => {
              const status      = dayMap.get(key) ?? null
              const isPast      = date < today
              const isToday     = date.getTime() === today.getTime()
              const isFuture    = date > today
              const isClickable = !disabled && !isFuture
              const cfg         = status ? STATUS_CFG[status] : null

              return (
                <button
                  key={key}
                  onClick={() => isClickable && onDayClick(date, status)}
                  disabled={!isClickable}
                  aria-label={`${date.toLocaleDateString("id-ID", { day: "numeric", month: "short" })} — ${status ?? "belum"}`}
                  className={cn(
                    "relative flex flex-col items-center justify-center rounded-[12px] border aspect-square",
                    "transition-all duration-150 text-[10px] font-semibold press-effect",
                    "disabled:cursor-default"
                  )}
                  style={{
                    background: cfg ? cfg.bg
                      : isToday  ? "var(--accent-subtle)"
                      : isPast   ? "var(--glass-bg-subtle)"
                      : "var(--glass-bg-subtle)",
                    borderColor: cfg ? cfg.bg
                      : isToday  ? "var(--accent)"
                      : isPast   ? "var(--border-subtle)"
                      : "transparent",
                    color: cfg ? cfg.text
                      : isToday  ? "var(--accent)"
                      : isPast   ? "var(--text-tertiary)"
                      : "var(--text-disabled)",
                  }}
                >
                  <span className="leading-none">{date.getDate()}</span>
                  {cfg && (
                    <span className="mt-0.5">
                      <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d={cfg.icon} />
                      </svg>
                    </span>
                  )}
                  {isToday && !status && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full"
                      style={{ backgroundColor: "var(--accent)" }} />
                  )}
                </button>
              )
            })}
            {Array.from({ length: 7 - week.length }).map((_, i) => <div key={`empty-${i}`} />)}
          </div>
        </div>
      ))}
    </div>
  )
}
