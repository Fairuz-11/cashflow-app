export type ChallengeStatus = "active" | "completed" | "cancelled"
export type DayStatus = "success" | "fail" | "skipped"
export type ChallengeDuration = 7 | 14 | 30

export interface ChallengeData {
  id: string
  userId: string
  name: string
  durationDays: ChallengeDuration
  targetSaving: number
  status: ChallengeStatus
  startDate: Date
  endDate: Date
  createdAt: Date
  updatedAt: Date
  days?: ChallengeDayData[]
}

export interface ChallengeDayData {
  id: string
  challengeId: string
  date: Date
  status: DayStatus
  note?: string | null
  createdAt: Date
  updatedAt: Date
}

export interface CreateChallengeInput {
  name: string
  durationDays: ChallengeDuration
  targetSaving: number
  startDate: Date
}

export interface ChallengeWithStats extends ChallengeData {
  successDays: number
  failDays: number
  skippedDays: number
  currentStreak: number
  bestStreak: number
  progressPercent: number
  estimatedSaving: number
  totalDaysElapsed: number
  totalDays: number
  isExpired: boolean
}
