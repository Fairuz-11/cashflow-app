import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getWalletSummary } from "@/lib/wallet-utils"

/**
 * GET /api/wallet/summary
 * Total saldo semua wallet aktif + breakdown per wallet.
 * Dipakai oleh Dashboard untuk menampilkan multi-wallet summary.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ total: 0, wallets: [] }, { status: 401 })
    }

    const summary = await getWalletSummary(session.user.id)

    return NextResponse.json(summary, {
      headers: {
        // Data keuangan — jangan di-cache
        "Cache-Control": "private, no-cache, must-revalidate",
      },
    })
  } catch (err) {
    console.error("[GET /api/wallet/summary]", err)
    return NextResponse.json({ total: 0, wallets: [] }, { status: 500 })
  }
}
