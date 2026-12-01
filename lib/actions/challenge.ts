"use server"

import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/session"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { cache } from "react"
import { createChallengeSchema, markDaySchema } from "@/lib/validations/challenge"
import { computeStats } from "@/lib/challenge-utils"
import type {
  ChallengeData,
  ChallengeDayData,
  ChallengeWithStats,
  ChallengeStatus,
  DayStatus,
} from "@/types/challenge"
import type { Challenge, ChallengeDay } from "@prisma/client"

export { computeStats }

// ─── Helpers ──────────────────────────────────────────────────────

function toChallengeData(c: Challenge, days?: ChallengeDay[]): ChallengeData {
  return {
    ...c,
    durationDays: c.durationDays as 7 | 14 | 30,
    targetSaving: Number(c.targetSaving),
    status: c.status as ChallengeStatus,
    days: days?.map(toDayData),
  }
}

function toDayData(d: ChallengeDay): ChallengeDayData {
  return {
    ...d,
    status: d.status as DayStatus,
    note: d.note ?? null,
  }
}

// ─── Queries ──────────────────────────────────────────────────────

/** Ambil challenge aktif milik user (dengan days) */
export const getActiveChallenge = cache(async (): Promise<ChallengeWithStats | null> => {
  const user = await requireAuth()

  const challenge = await prisma.challenge.findFirst({
    where: { userId: user.id, status: "active" },
    include: { days: { orderBy: { date: "asc" } } },
    orderBy: { createdAt: "desc" },
  })

  if (!challenge) return null

  const data = toChallengeData(challenge, challenge.days)
  return computeStats(data, data.days ?? [])
})

/** Ambil semua challenge (riwayat) milik user */
export const getChallengeHistory = cache(async (): Promise<ChallengeWithStats[]> => {
  const user = await requireAuth()

  const challenges = await prisma.challenge.findMany({
    where: { userId: user.id, status: { in: ["completed", "cancelled"] } },
    include: { days: { orderBy: { date: "asc" } } },
    orderBy: { createdAt: "desc" },
  })

  return challenges.map(c => {
    const data = toChallengeData(c, c.days)
    return computeStats(data, data.days ?? [])
  })
})

/** Ambil satu challenge by id (ownership check) */
export async function getChallengeById(id: string): Promise<ChallengeWithStats | null> {
  const user = await requireAuth()

  const challenge = await prisma.challenge.findFirst({
    where: { id, userId: user.id },
    include: { days: { orderBy: { date: "asc" } } },
  })

  if (!challenge) return null
  const data = toChallengeData(challenge, challenge.days)
  return computeStats(data, data.days ?? [])
}

// ─── Mutations ────────────────────────────────────────────────────

/** Buat challenge baru. Hanya boleh ada 1 challenge aktif sekaligus. */
export async function createChallenge(
  input: z.infer<typeof createChallengeSchema>
) {
  const user = await requireAuth()

  try {
    const data = createChallengeSchema.parse(input)

    // Cek apakah sudah ada challenge aktif
    const existing = await prisma.challenge.findFirst({
      where: { userId: user.id, status: "active" },
    })
    if (existing) {
      return { success: false, error: "Kamu masih memiliki tantangan yang sedang berjalan." }
    }

    const startDate = new Date(data.startDate)
    startDate.setHours(0, 0, 0, 0)
    const endDate = new Date(startDate)
    endDate.setDate(endDate.getDate() + data.durationDays - 1)
    endDate.setHours(23, 59, 59, 999)

    const challenge = await prisma.challenge.create({
      data: {
        userId: user.id,
        name: data.name,
        durationDays: data.durationDays,
        targetSaving: data.targetSaving,
        status: "active",
        startDate,
        endDate,
      },
    })

    revalidatePath("/challenge")
    return { success: true, challenge: toChallengeData(challenge) }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: "Gagal membuat tantangan" }
  }
}

/** Selesaikan challenge (manual complete) */
export async function completeChallenge(id: string) {
  const user = await requireAuth()

  try {
    const challenge = await prisma.challenge.findFirst({
      where: { id, userId: user.id, status: "active" },
    })
    if (!challenge) return { success: false, error: "Tantangan tidak ditemukan" }

    await prisma.challenge.update({
      where: { id },
      data: { status: "completed" },
    })

    revalidatePath("/challenge")
    return { success: true }
  } catch {
    return { success: false, error: "Gagal menyelesaikan tantangan" }
  }
}

/** Batalkan challenge */
export async function cancelChallenge(id: string) {
  const user = await requireAuth()

  try {
    const challenge = await prisma.challenge.findFirst({
      where: { id, userId: user.id, status: "active" },
    })
    if (!challenge) return { success: false, error: "Tantangan tidak ditemukan" }

    await prisma.challenge.update({
      where: { id },
      data: { status: "cancelled" },
    })

    revalidatePath("/challenge")
    return { success: true }
  } catch {
    return { success: false, error: "Gagal membatalkan tantangan" }
  }
}

/** Tandai hari sebagai success / fail / skipped */
export async function markChallengeDay(
  input: z.infer<typeof markDaySchema>
) {
  const user = await requireAuth()

  try {
    const data = markDaySchema.parse(input)

    // Ownership check
    const challenge = await prisma.challenge.findFirst({
      where: { id: data.challengeId, userId: user.id },
    })
    if (!challenge) return { success: false, error: "Tantangan tidak ditemukan" }

    // Normalise date ke midnight UTC
    const date = new Date(data.date)
    date.setHours(0, 0, 0, 0)

    const day = await prisma.challengeDay.upsert({
      where: { challengeId_date: { challengeId: data.challengeId, date } },
      update: { status: data.status, note: data.note ?? null },
      create: {
        challengeId: data.challengeId,
        date,
        status: data.status,
        note: data.note ?? null,
      },
    })

    revalidatePath("/challenge")
    return { success: true, day: toDayData(day) }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: "Gagal menyimpan status hari" }
  }
}
