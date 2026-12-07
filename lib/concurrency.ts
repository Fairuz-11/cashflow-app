import { Prisma } from "@prisma/client"

/**
 * Prisma error code untuk serialization failure.
 * Prisma 5.x menyetel error.code = "P2034" ketika PostgreSQL
 * mengembalikan serialization failure (SQLSTATE 40001) atau
 * deadlock detected (SQLSTATE 40P01).
 *
 * Referensi: https://www.prisma.io/docs/orm/reference/error-reference#p2034
 */
const PRISMA_SERIALIZATION_ERROR = "P2034"

/**
 * SQLSTATE PostgreSQL yang menunjukkan kondisi yang sama.
 * Dijaga sebagai fallback kalau versi Prisma tertentu tidak mengisi error.code
 * dengan P2034 (misalnya versi lama atau edge case tertentu).
 */
const RETRYABLE_PG_SQLSTATE = new Set([
  "40001", // serialization_failure
  "40P01", // deadlock_detected
])

/**
 * Cek apakah error adalah serialization failure / deadlock yang aman di-retry.
 *
 * Urutan pemeriksaan:
 * 1. Harus instance PrismaClientKnownRequestError — error bisnis (mis. saldo
 *    tidak cukup, wallet tidak ditemukan) dilempar sebagai Error biasa, bukan
 *    PrismaClientKnownRequestError, sehingga tidak akan lolos ke sini.
 * 2. Periksa error.code === "P2034" — ini adalah cara utama dan terpercaya
 *    di Prisma 5.x.
 * 3. Sebagai fallback, periksa meta?.code (SQLSTATE) agar kompatibel dengan
 *    versi Prisma yang mungkin tidak mengisi error.code dengan P2034.
 *    Pemeriksaan ini dibatasi ketat ke set RETRYABLE_PG_SQLSTATE agar
 *    error Prisma lain yang kebetulan punya meta.code tidak ikut di-retry.
 *
 * Error yang TIDAK akan di-retry:
 * - Error(saldo tidak cukup)         → bukan PrismaClientKnownRequestError
 * - Error(wallet tidak ditemukan)    → bukan PrismaClientKnownRequestError
 * - ZodError                        → bukan PrismaClientKnownRequestError
 * - Prisma P2002 (unique constraint) → error.code !== P2034, meta tidak match
 * - Prisma P2003 (foreign key)       → error.code !== P2034, meta tidak match
 */
function isRetryable(error: unknown): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false

  // Pemeriksaan utama: Prisma 5.x error code P2034
  if (error.code === PRISMA_SERIALIZATION_ERROR) return true

  // Fallback: SQLSTATE dari PostgreSQL via meta.code
  // Dibatasi ketat ke RETRYABLE_PG_SQLSTATE agar tidak over-retry
  const meta    = error.meta as Record<string, unknown> | undefined
  const pgCode  = typeof meta?.["code"] === "string" ? meta["code"] : undefined
  if (pgCode !== undefined && RETRYABLE_PG_SQLSTATE.has(pgCode)) return true

  return false
}

/**
 * Jalankan operasi database dengan Serializable isolation + retry otomatis.
 *
 * Ketika PostgreSQL mendeteksi konflik Serializable, ia abort transaksi dengan
 * error 40001 (SerializationFailure) yang dipetakan Prisma ke P2034.
 * Transaksi yang gagal belum commit — aman untuk diulang.
 *
 * Semantik maxRetries:
 *   maxRetries = 3  →  1 percobaan awal + 3 retry = maksimal 4 percobaan
 *   Backoff urutan: 50ms (retry 1), 100ms (retry 2), 200ms (retry 3)
 *
 * @param operation  Fungsi yang memanggil prisma.$transaction(..., { isolationLevel: Serializable })
 * @param maxRetries Jumlah retry setelah percobaan pertama (default: 3)
 *
 * @example
 * const result = await withSerializableRetry(async () => {
 *   return prisma.$transaction(
 *     async (tx) => { ... },
 *     { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
 *   )
 * })
 */
export async function withSerializableRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  /*
   * retryCount melacak berapa kali sudah di-retry (bukan attempt).
   * - retryCount = 0 : percobaan pertama (belum pernah retry)
   * - retryCount = 1 : setelah retry pertama, backoff 50ms
   * - retryCount = 2 : setelah retry kedua, backoff 100ms
   * - retryCount = 3 : setelah retry ketiga, backoff 200ms
   * - retryCount > maxRetries : lempar error terakhir
   */
  let retryCount = 0

  while (true) {
    try {
      return await operation()
    } catch (error) {
      // Error bukan retryable — langsung lempar tanpa retry
      if (!isRetryable(error)) throw error

      // Sudah mencapai batas retry — lempar error terakhir
      if (retryCount >= maxRetries) throw error

      // Hitung backoff sebelum retry berikutnya:
      // retry 1 → 50ms, retry 2 → 100ms, retry 3 → 200ms
      const delayMs = 50 * Math.pow(2, retryCount)
      await new Promise<void>(resolve => setTimeout(resolve, delayMs))

      retryCount++
    }
  }
}
