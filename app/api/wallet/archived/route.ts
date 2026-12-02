import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { computeWalletBalances } from "@/lib/wallet-utils"

export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json([], { status: 401 })

    const wallets = await prisma.wallet.findMany({
      where:   { userId: session.user.id, status: "archived" },
      orderBy: { updatedAt: "desc" },
    })

    if (wallets.length === 0) return NextResponse.json([])

    const ids      = wallets.map(w => w.id)
    const balances = await computeWalletBalances(ids)

    return NextResponse.json(wallets.map(w => ({
      ...w,
      initialBalance: Number(w.initialBalance),
      balance:        balances.get(w.id) ?? 0,
      transactionCount: 0,
    })))
  } catch (err) {
    console.error("[GET /api/wallet/archived]", err)
    return NextResponse.json([], { status: 500 })
  }
}
