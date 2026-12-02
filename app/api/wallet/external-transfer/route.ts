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

    const transfers = await prisma.externalTransfer.findMany({
      where: {
        userId: session.user.id,
        ...(walletId ? { walletId } : {}),
      },
      include: {
        wallet: { select: { id: true, name: true, icon: true, color: true, type: true } },
      },
      orderBy: { transferDate: "desc" },
      take:    limit,
    })

    return NextResponse.json(
      transfers.map(t => ({
        ...t,
        amount: Number(t.amount),
      }))
    )
  } catch (err) {
    console.error("[GET /api/wallet/external-transfer]", err)
    return NextResponse.json([], { status: 500 })
  }
}
