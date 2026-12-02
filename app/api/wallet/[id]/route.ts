import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { computeWalletBalance } from "@/lib/wallet-utils"

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json(null, { status: 401 })

    const { id } = await params

    const wallet = await prisma.wallet.findFirst({
      where: { id, userId: session.user.id },
    })
    if (!wallet) return NextResponse.json(null, { status: 404 })

    const balance = await computeWalletBalance(id)
    const txCount = await prisma.transaction.count({ where: { walletId: id } })

    return NextResponse.json({
      ...wallet,
      initialBalance:   Number(wallet.initialBalance),
      balance,
      transactionCount: txCount,
    })
  } catch (err) {
    console.error("[GET /api/wallet/[id]]", err)
    return NextResponse.json(null, { status: 500 })
  }
}
