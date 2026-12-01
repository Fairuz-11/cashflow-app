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
import type { ChallengeWithStats, DayStatus } from "@/types/challenge"

interface MarkTarget {
  date: Date
  currentStatus: DayStatus | null
}

export default function ChallengePage() {
  const [userName, setUserName]           = useState<string | null>(null)
  const [active, setActive]               = useState<ChallengeWithStats | null>(null)
  const [history, setHistory]             = useState<ChallengeWithStats[]>([])
  const [isLoading, setIsLoading]         = useState(true)
  const [showCreate, setShowCreate]       = useState(false)
  const [markTarget, setMarkTarget]       = useState<MarkTarget | null>(null)
  const [showHistory, setShowHistory]     = useState(false)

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

  const handleDayClick = (date: Date, currentStatus: DayStatus | null) => {
    setMarkTarget({ date, currentStatus })
  }

  return (
    <DashboardLayout userName={userName}>
      <div className="mx-auto max-w-2xl space-y-5 pb-24 lg:max-w-2xl lg:pb-8">

        {/* ── Header ── */}
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              Tantangan
            </p>
            <h1 className="mt-0.5 text-xl font-bold text-slate-900 sm:text-2xl">
              No-Spend Challenge
            </h1>
          </div>
          {!active && !isLoading && (
            <button
              onClick={() => setShowCreate(true)}
              className="flex shrink-0 items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-sm font-semibold text-white hover:bg-slate-800 active:scale-95 transition-all"
            >
              <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              Mulai
            </button>
          )}
        </div>

        {/* ── Loading skeleton ── */}
        {isLoading && (
          <div className="space-y-4 animate-pulse">
            <div className="h-56 rounded-2xl bg-slate-200" />
            <div className="h-40 rounded-2xl bg-slate-100" />
          </div>
        )}

        {/* ── No active challenge ── */}
        {!isLoading && !active && (
          <ChallengeEmpty onStart={() => setShowCreate(true)} />
        )}

        {/* ── Active challenge ── */}
        {!isLoading && active && (
          <>
            {/* Progress card */}
            <ChallengeProgress challenge={active} />

            {/* Actions (complete/cancel) — hanya untuk active */}
            {active.status === "active" && (
              <ChallengeActions
                challengeId={active.id}
                challengeName={active.name}
                isExpired={active.isExpired}
                onSuccess={load}
              />
            )}

            {/* Daily tracking calendar */}
            <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden"
              style={{ boxShadow: "0 1px 4px 0 rgba(15,23,42,0.06)" }}>
              <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3 sm:px-6">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Kalender Harian
                </p>
                <div className="flex items-center gap-3 text-[11px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-sm bg-emerald-500" />Berhasil
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-sm bg-red-400" />Gagal
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="h-2 w-2 rounded-sm bg-slate-200" />Lewati
                  </span>
                </div>
              </div>
              <div className="px-4 py-4 sm:px-6">
                <ChallengeCalendar
                  challenge={active}
                  onDayClick={handleDayClick}
                  disabled={active.status !== "active"}
                />
              </div>

              {/* Tip */}
              {active.status === "active" && (
                <div className="border-t border-slate-100 px-5 py-3 sm:px-6">
                  <p className="text-xs text-slate-400">
                    Ketuk tanggal untuk menandai status hari tersebut.
                  </p>
                </div>
              )}
            </div>
          </>
        )}

        {/* ── History section ── */}
        {!isLoading && history.length > 0 && (
          <div className="space-y-3">
            <button
              onClick={() => setShowHistory(h => !h)}
              className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-slate-900 transition-colors"
            >
              <svg
                className={`h-4 w-4 transition-transform ${showHistory ? "rotate-90" : ""}`}
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
              Riwayat Tantangan
              <span className="text-xs font-normal text-slate-400">({history.length})</span>
            </button>
            {showHistory && <ChallengeHistory challenges={history} />}
          </div>
        )}

      </div>

      {/* ── Modals ── */}
      {showCreate && (
        <CreateChallengeModal
          onClose={() => setShowCreate(false)}
          onSuccess={load}
        />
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
