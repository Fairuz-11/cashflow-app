import { NextResponse } from "next/server"
import { requireAuth } from "@/lib/session"

/**
 * GET /api/user
 *
 * Mengembalikan informasi akun pengguna yang sedang login.
 *
 * Security:
 * - Cache-Control: private, no-store, max-age=0
 *   "private"  — respons hanya boleh disimpan oleh browser pengguna itu sendiri,
 *                tidak boleh disimpan di shared cache (CDN, proxy, ISP).
 *   "no-store" — browser juga tidak menyimpan respons ini ke cache disk/memory.
 *   Ini penting karena respons berisi data pribadi (nama, email).
 *
 * - requireAuth() sudah menangani autentikasi dan melempar error jika
 *   session tidak valid — tidak ada perubahan pada logika autentikasi.
 */
export async function GET() {
  try {
    const user = await requireAuth()

    return NextResponse.json(
      {
        id:    user.id,
        name:  user.name,
        email: user.email,
      },
      {
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
        },
      }
    )
  } catch {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    )
  }
}
