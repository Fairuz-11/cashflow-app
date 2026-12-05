import { NextResponse } from "next/server"
import { Prisma } from "@prisma/client"
import { requireAuth } from "@/lib/session"
import { prisma } from "@/lib/prisma"

export async function GET(request: Request) {
  try {
    const user = await requireAuth()
    const { searchParams } = new URL(request.url)
    const requestedType = searchParams.get("type")
    const type = requestedType === "income" || requestedType === "expense" ? requestedType : null

    const where: Prisma.TransactionWhereInput = {
      userId: user.id,
      ...(type ? { type } : {}),
    }

    const transactions = await prisma.transaction.findMany({
      where,
      orderBy: { transactionDate: "desc" },
    })

    const formatted = transactions.map(t => ({
      ...t,
      amount:   Number(t.amount),
      // Pastikan walletId selalu ada di response (null jika tidak ada)
      walletId: t.walletId ?? null,
    }))

    return NextResponse.json(formatted, {
      headers: {
        // Data keuangan — cache pendek, jangan stale terlalu lama
        "Cache-Control": "private, no-cache, must-revalidate",
      },
    })
  } catch (error) {
    console.error("Error fetching transactions:", error)
    return NextResponse.json(
      { error: "Failed to fetch transactions" },
      { status: 500 }
    )
  }
}
