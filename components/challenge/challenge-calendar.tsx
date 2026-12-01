"use client"

import { useMemo } from "react"
import type { ChallengeWithStats, DayStatus } from "@/types/challenge"

interface ChallengeCalendarProps {
  challenge: ChallengeWithStats
  onDayClick: (date: Date, currentStatus: DayStatus | null) => void
  disabled?: boolean
}

const STATUS_STYLES: Record<DayStatus, string> = {
  success: "bg-emerald-500 text-white border-emerald-500",
  fail:    "bg-red-400 text-white border-red-400",
  skipped: "bg-slate-200 text-slate-500 border-slate-200",
}

const STATUS_ICON: Record<DayStatus, React.ReactNode> = {
  success: (
    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
    </svg>
  ),
  fail: (
    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  skipped: (
    <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
    </svg>
  ),
}

export function ChallengeCalendar({ challenge, onDayClick, disabled }: ChallengeCalendarProps) {
  const { days, startDate, durationDays } = challenge

  // Map date string → day data
  const dayMap = useMemo(() => {
    const m = new Map<string, DayStatus>()
    for (const d of (days ?? [])) {
      m.set(new Date(d.date).toISOString().slice(0, 10), d.status as DayStatus)
    }
    return m
  }, [days])

  // Build array of all days in challenge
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

  // Group into weeks of 7
  const weeks: (typeof allDays)[] = []
  for (let i = 0; i < allDays.length; i += 7) {
    weeks.push(allDays.slice(i, i + 7))
  }

  const weekLabels = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"]

  return (
    <div className="space-y-3">
      {weeks.map((week, wi) => (
        <div key={wi}>
          {/* Week label */}
          <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400 mb-2">
            Minggu {wi + 1}
          </p>

          {/* Day headers */}
          <div className="grid grid-cols-7 gap-1 mb-1">
            {week.map((_, di) => (
              <p key={di} className="text-center text-[10px] text-slate-400 font-medium">
                {weekLabels[di % 7]}
              </p>
            ))}
          </div>

          {/* Day cells */}
          <div className="grid grid-cols-7 gap-1">
            {week.map(({ date, key }) => {
              const status = dayMap.get(key) ?? null
              const isPast = date < today
              const isToday = date.getTime() === today.getTime()
              const isFuture = date > today
              const isClickable = !disabled && !isFuture

              return (
                <button
                  key={key}
                  onClick={() => isClickable && onDayClick(date, status)}
                  disabled={!isClickable}
                  aria-label={`${date.toLocaleDateString("id-ID", { day: "numeric", month: "short" })} — ${status ?? "belum ditandai"}`}
                  className={`
                    relative flex flex-col items-center justify-center rounded-xl border
                    aspect-square transition-all duration-150 text-[10px] font-semibold
                    ${status ? STATUS_STYLES[status] : isToday
                      ? "border-slate-900 bg-white text-slate-900"
                      : isPast
                        ? "border-dashed border-slate-200 bg-white text-slate-400"
                        : "border-slate-100 bg-slate-50 text-slate-300"}
                    ${isClickable && !status ? "hover:border-slate-400 hover:bg-slate-100" : ""}
                    ${isClickable && status ? "hover:opacity-80" : ""}
                    disabled:cursor-default
                  `}
                >
                  {/* Date number */}
                  <span className="leading-none">
                    {date.getDate()}
                  </span>
                  {/* Status icon */}
                  {status && (
                    <span className="mt-0.5">
                      {STATUS_ICON[status]}
                    </span>
                  )}
                  {/* Today dot */}
                  {isToday && !status && (
                    <span className="absolute bottom-1 left-1/2 -translate-x-1/2 h-1 w-1 rounded-full bg-slate-900" />
                  )}
                </button>
              )
            })}

            {/* Fill empty cells if week < 7 days */}
            {Array.from({ length: 7 - week.length }).map((_, i) => (
              <div key={`empty-${i}`} />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
