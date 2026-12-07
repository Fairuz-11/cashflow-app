import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

/**
 * GET /api/debug
 *
 * Endpoint diagnostik koneksi database.
 *
 * Security:
 * - Di production: selalu 404. Endpoint ini tidak boleh dapat diakses publik
 *   karena tidak ada kebutuhan fungsional di production dan berpotensi
 *   mengekspos informasi internal.
 * - Di development: hanya mengembalikan status koneksi tanpa detail sensitif
 *   (tidak ada jumlah user, tidak ada pesan error mentah, tidak ada kode Prisma).
 */
export async function GET() {
  // Blokir akses di production — kembalikan 404 agar tidak bocorkan keberadaan endpoint
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Not found" },
      { status: 404 }
    )
  }

  // Hanya berjalan di development
  try {
    await prisma.$queryRaw`SELECT 1`
    return NextResponse.json(
      { status: "ok", database: "connected" },
      {
        headers: {
          // Jangan cache respons diagnostik sama sekali
          "Cache-Control": "no-store",
        },
      }
    )
  } catch {
    // Jangan kembalikan pesan error mentah — hanya status generik
    return NextResponse.json(
      { status: "error", database: "unreachable" },
      { status: 503 }
    )
  }
}
