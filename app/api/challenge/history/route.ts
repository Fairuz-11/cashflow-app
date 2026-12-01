import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { computeStats } from "@/lib/challenge-utils"
import type { ChallengeStatus, DayStatus, ChallengeData, ChallengeDayData } from "@/types/challenge"
import type { Challenge, ChallengeDay } from "@prisma/client"

function toChallengeData(c: Challenge, days: ChallengeDay[]): ChallengeData {
  return {
    ...c,
    durationDays: c.durationDays as 7 | 14 | 30,
    targetSaving: Number(c.targetSaving),
    status: c.status as ChallengeStatus,
    days: days.map(d => ({
      ...d,
      status: d.status as DayStatus,
      note: d.note ?? null,
    } satisfies ChallengeDayData)),
  }
}

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json([], { status: 401 })
    }

    const challenges = await prisma.challenge.findMany({
      where: {
        userId: session.user.id,
        status: { in: ["completed", "cancelled"] },
      },
      include: { days: { orderBy: { date: "asc" } } },
      orderBy: { createdAt: "desc" },
    })

    const result = challenges.map(c => {
      const data = toChallengeData(c, c.days)
      return computeStats(data, data.days ?? [])
    })

    return NextResponse.json(result)
  } catch (err) {
    console.error("[GET /api/challenge/history]", err)
    return NextResponse.json([], { status: 500 })
  }
}
