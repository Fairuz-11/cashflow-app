"use client"

import { useEffect, useState, useCallback } from "react"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { ChallengeProgress } from "@/components/challenge/challenge-progress"
import { ChallengeCalendar } from "@/components/challenge/challenge-calendar"
import { ChallengeHistory } from "@/components/challenge/challenge-history"
import { ChallengeEmpty } from "@/components/challenge/challenge-empty"
import { ChallengeActions } from "@/components/challenge/challenge-actions"
import { CreateChallengeModal } from "@/components/challenge/create-challenge-modal"
import { MarkDayModal } from "@/components/challenge/mark-day-modal"
import { PageHeader } from "@/components/ui/page-header"
import { GlassButton } from "@/components/ui/glass-button"
import { cn } from "@/lib/cn"
import type { ChallengeWithStats, DayStatus } from "@/types/challenge"

interface MarkTarget {
  date:          Date
  currentStatus: DayStatus | null
}

export default function ChallengePage() {
  const [userName,     setUserName]    = useState<string | null>(null)
  const [active,       setActive]      = useState<ChallengeWithStats | null>(null)
  const [history,      setHistory]     = useState<ChallengeWithStats[]>([])
  const [isLoading,    setIsLoading]   = useState(true)
  const [showCreate,   setShowCreate]  = useState(false)
  const [markTarget,   setMarkTarget]  = useState<MarkTarget | null>(null)
  const [showHistory,  setShowHistory] = useState(false)

  const load = useCallback(async () => {
    setIsLoading(true)
    try {
      const [userRes, activeRes, histRes] = await Promise.all([
        fetch("/api/user"),
        fetch(`/api/challenge/active?t=${Date.now()}`),
        fetch(`/api/challenge/history?t=${Date.now()}`),
      ])
      if (userRes.ok)   setUserName((await userRes.json()).name)
      if (activeRes.ok) setActive(await activeRes.json())
      if (histRes.ok)   setHistory(await histRes.json())
    } catch {}
    finally { setIsLoading(false) }
  }, [])

  useEffect(() => { void load() }, [load])

  return (
    <DashboardLayout userName={userName}>
      <div className="mx-auto max-w-2xl space-y-5 pb-2 stagger-children animate-slide-up lg:max-w-2xl">

        {/* Header */}
        <PageHeader
          eyebrow="Tantangan"
          title="No-Spend Challenge"
          action={
            !active && !isLoading ? (
              <GlassButton
                variant="primary"
                size="sm"
                onClick={() => setShowCreate(true)}
                leftIcon={
                  <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                }
              >
                Mulai
              </GlassButton>
            ) : undefined
          }
        />

        {/* Loading skeleton */}
        {isLoading && (
          <div className="space-y-4 animate-pulse">
            <div className="h-56 rounded-[24px]" style={{ background: "var(--glass-bg)" }} />
            <div className="h-40 rounded-[24px]" style={{ background: "var(--glass-bg-subtle)" }} />
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !active && (
          <ChallengeEmpty onStart={() => setShowCreate(true)} />
        )}

        {/* Active challenge */}
        {!isLoading && active && (
          <>
            <ChallengeProgress challenge={active} />

            {active.status === "active" && (
              <ChallengeActions
                challengeId={active.id}
                challengeName={active.name}
                isExpired={active.isExpired}
                onSuccess={load}
              />
            )}

            {/* Calendar */}
            <div className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
              <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-5 py-3.5 sm:px-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">
                  Kalender Harian
                </p>
                {/* Legend */}
                <div className="flex items-center gap-3 text-[11px] text-[var(--text-tertiary)]">
                  {[
                    { color: "var(--positive)",  label: "Berhasil" },
                    { color: "var(--negative)",  label: "Gagal"    },
                    { color: "var(--glass-bg-strong)", label: "Lewati" },
                  ].map(l => (
                    <span key={l.label} className="flex items-center gap-1">
                      <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: l.color }} />
                      {l.label}
                    </span>
                  ))}
                </div>
              </div>

              <div className="px-4 py-5 sm:px-6">
                <ChallengeCalendar
                  challenge={active}
                  onDayClick={(date, status) => setMarkTarget({ date, currentStatus: status })}
                  disabled={active.status !== "active"}
                />
              </div>

              {active.status === "active" && (
                <div className="border-t border-[var(--border-subtle)] px-5 py-3 sm:px-6">
                  <p className="text-xs text-[var(--text-tertiary)]">
                    Ketuk tanggal untuk menandai status hari tersebut.
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {/* History */}
        {!isLoading && history.length > 0 && (
          <div className="space-y-3">
            <button
              onClick={() => setShowHistory(h => !h)}
              className="flex items-center gap-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors press-effect"
            >
              <svg
                className={cn("h-4 w-4 transition-transform", showHistory && "rotate-90")}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Riwayat Tantangan
              <span className="text-xs text-[var(--text-tertiary)]">({history.length})</span>
            </button>
            {showHistory && <ChallengeHistory challenges={history} />}
          </div>
        )}
      </div>

      {/* Modals */}
      {showCreate && (
        <CreateChallengeModal onClose={() => setShowCreate(false)} onSuccess={load} />
      )}

      {markTarget && active && (
        <MarkDayModal
          challengeId={active.id}
          date={markTarget.date}
          currentStatus={markTarget.currentStatus}
          onClose={() => setMarkTarget(null)}
          onSuccess={load}
        />
      )}
    </DashboardLayout>
  )
}
