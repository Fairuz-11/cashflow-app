import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { getWalletActivity } from "@/lib/actions/wallet"

export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) return NextResponse.json([], { status: 401 })

    const { id }     = await params
    const { searchParams } = new URL(req.url)
    const limit      = Math.min(Number(searchParams.get("limit") ?? 50), 200)

    const result = await getWalletActivity(id, limit)
    if (!result.success) return NextResponse.json([], { status: 404 })

    return NextResponse.json(result.data)
  } catch (err) {
    console.error("[GET /api/wallet/[id]/activity]", err)
    return NextResponse.json([], { status: 500 })
  }
}
