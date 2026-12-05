import { NextResponse } from "next/server"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { deleteExternalTransfer } from "@/lib/actions/wallet"

/**
 * DELETE /api/wallet/external-transfer/[id]
 * Hapus external transfer by id.
 */
export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getServerSession(authOptions)
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }

    const { id } = await params
    const result = await deleteExternalTransfer(id)

    if (!result.success) {
      return NextResponse.json({ error: result.error }, { status: 400 })
    }

    return NextResponse.json({ success: true })
  } catch (err) {
    console.error("[DELETE /api/wallet/external-transfer/[id]]", err)
    return NextResponse.json({ error: "Gagal menghapus transfer" }, { status: 500 })
  }
}
