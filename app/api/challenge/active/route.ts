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
      return NextResponse.json(null, { status: 401 })
    }

    const challenge = await prisma.challenge.findFirst({
      where: { userId: session.user.id, status: "active" },
      include: { days: { orderBy: { date: "asc" } } },
      orderBy: { createdAt: "desc" },
    })

    if (!challenge) return NextResponse.json(null)

    const data = toChallengeData(challenge, challenge.days)
    const withStats = computeStats(data, data.days ?? [])
    return NextResponse.json(withStats)
  } catch (err) {
    console.error("[GET /api/challenge/active]", err)
    return NextResponse.json(null, { status: 500 })
  }
}
