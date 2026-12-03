import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

export async function GET(req: Request) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json([], { status: 401 })

    const { searchParams } = new URL(req.url)
    const walletId = searchParams.get("walletId")
    const limit    = Math.min(Number(searchParams.get("limit") ?? 20), 100)

    const adjustments = await prisma.balanceAdjustment.findMany({
      where: {
        userId: session.user.id,
        ...(walletId ? { walletId } : {}),
      },
      include: {
        wallet: {
          select: { id: true, name: true, icon: true, color: true, type: true },
        },
      },
      orderBy: { adjustmentDate: "desc" },
      take:    limit,
    })

    return NextResponse.json(
      adjustments.map(a => ({
        ...a,
        amount:        Number(a.amount),
        balanceBefore: Number(a.balanceBefore),
        balanceAfter:  Number(a.balanceAfter),
      }))
    )
  } catch (err) {
    console.error("[GET /api/wallet/adjustment]", err)
    return NextResponse.json([], { status: 500 })
  }
}
