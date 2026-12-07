import { Prisma } from "@prisma/client"

/**
 * PostgreSQL error codes yang menunjukkan serialization failure.
 * Transaksi yang gagal karena ini aman untuk di-retry karena
 * belum ada efek samping yang committed.
 */
const RETRYABLE_PG_CODES = new Set([
  "40001", // serialization_failure  — konflik terdeteksi oleh Serializable isolation
  "40P01", // deadlock_detected      — deadlock antar transaksi
])

/**
 * Cek apakah error Prisma disebabkan oleh serialization failure / deadlock.
 * Hanya error ini yang aman di-retry.
 */
function isRetryable(error: unknown): boolean {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return false
  // Prisma menyimpan meta.code dari PostgreSQL di dalam meta
  const meta = error.meta as Record<string, unknown> | undefined
  const pgCode = meta?.["code"] as string | undefined
  return pgCode !== undefined && RETRYABLE_PG_CODES.has(pgCode)
}

/**
 * Jalankan operasi database dengan Serializable isolation + retry otomatis.
 *
 * Serializable menjamin tidak ada anomali konkuren (phantom read, write skew,
 * dll.). PostgreSQL akan melempar SerializationFailure jika mendeteksi konflik,
 * dan kita retry karena operasi belum commit.
 *
 * @param operation  Fungsi yang menjalankan prisma.$transaction Serializable
 * @param maxRetries Jumlah maksimal retry (default: 3)
 *
 * @example
 * const result = await withSerializableRetry(async () => {
 *   return prisma.$transaction(async (tx) => {
 *     // ... cek saldo dan insert
 *   }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable })
 * })
 */
export async function withSerializableRetry<T>(
  operation: () => Promise<T>,
  maxRetries = 3
): Promise<T> {
  let attempt = 0

  while (true) {
    try {
      return await operation()
    } catch (error) {
      attempt++

      // Hanya retry jika error retryable dan belum melebihi batas
      if (isRetryable(error) && attempt < maxRetries) {
        // Exponential backoff: 50ms, 100ms, 200ms
        const delayMs = 50 * Math.pow(2, attempt - 1)
        await new Promise(resolve => setTimeout(resolve, delayMs))
        continue
      }

      // Error bukan retryable ATAU sudah melebihi batas — lempar kembali
      throw error
    }
  }
}
