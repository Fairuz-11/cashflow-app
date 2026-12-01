import type { ChallengeData, ChallengeDayData, ChallengeWithStats } from "@/types/challenge"

/**
 * Pure function — hitung stats dari challenge data + days.
 * Tidak ada side effects, aman dipanggil dari mana saja.
 */
export function computeStats(
  challenge: ChallengeData,
  days: ChallengeDayData[]
): ChallengeWithStats {
  const now = new Date()
  const start = new Date(challenge.startDate)
  const end = new Date(challenge.endDate)

  const totalDays = challenge.durationDays
  const msPerDay = 86_400_000
  const totalDaysElapsed = Math.min(
    Math.max(0, Math.floor((now.getTime() - start.getTime()) / msPerDay) + 1),
    totalDays
  )
  const isExpired = now > end

  const successDays = days.filter(d => d.status === "success").length
  const failDays    = days.filter(d => d.status === "fail").length
  const skippedDays = days.filter(d => d.status === "skipped").length

  // Current streak — hari berhasil berturut-turut dari terbaru ke belakang
  const sortedDesc = [...days].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  )
  let currentStreak = 0
  for (const d of sortedDesc) {
    if (d.status === "success") currentStreak++
    else if (d.status === "fail") break
  }

  // Best streak
  const sortedAsc = [...days].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  )
  let bestStreak = 0
  let tempStreak = 0
  for (const d of sortedAsc) {
    if (d.status === "success") {
      tempStreak++
      bestStreak = Math.max(bestStreak, tempStreak)
    } else if (d.status === "fail") {
      tempStreak = 0
    }
  }

  const progressPercent =
    totalDays > 0 ? Math.round((totalDaysElapsed / totalDays) * 100) : 0

  const savingPerDay    = totalDays > 0 ? challenge.targetSaving / totalDays : 0
  const estimatedSaving = Math.round(savingPerDay * successDays)

  return {
    ...challenge,
    days,
    successDays,
    failDays,
    skippedDays,
    currentStreak,
    bestStreak,
    progressPercent,
    estimatedSaving,
    totalDaysElapsed,
    totalDays,
    isExpired,
  }
}
