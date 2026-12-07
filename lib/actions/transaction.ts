"use server"

import { prisma } from "@/lib/prisma"
import { Prisma } from "@prisma/client"
import type { Transaction } from "@prisma/client"
import { requireAuth } from "@/lib/session"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { TransactionData } from "@/types/transaction"
import { transactionSchema } from "@/lib/validations/transaction"
import { cache } from "react"
import { withSerializableRetry } from "@/lib/concurrency"

// ─── Helper ───────────────────────────────────────────────────────

function toTransactionData(t: Transaction): TransactionData {
  return {
    ...t,
    type:     t.type as "income" | "expense",
    amount:   Number(t.amount),
    walletId: t.walletId ?? null,
  }
}

/**
 * Hitung saldo wallet di dalam Prisma transaction context.
 * Digunakan untuk atomic check saat create/update expense.
 */
async function computeBalanceInTx(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  walletId: string
): Promise<number> {
  const [
    wallet,
    incomeSum,
    expenseSum,
    transferInSum,
    transferOutSum,
    externalSum,
    adjustmentSum,
  ] = await Promise.all([
    tx.wallet.findUnique({ where: { id: walletId }, select: { initialBalance: true } }),
    tx.transaction.aggregate({ where: { walletId, type: "income" },  _sum: { amount: true } }),
    tx.transaction.aggregate({ where: { walletId, type: "expense" }, _sum: { amount: true } }),
    tx.walletTransfer.aggregate({ where: { toWalletId:   walletId }, _sum: { amount: true } }),
    tx.walletTransfer.aggregate({ where: { fromWalletId: walletId }, _sum: { amount: true } }),
    tx.externalTransfer.aggregate({ where: { walletId },             _sum: { amount: true } }),
    tx.balanceAdjustment.aggregate({ where: { walletId },            _sum: { amount: true } }),
  ])

  return (
    Number(wallet?.initialBalance   ?? 0) +
    Number(incomeSum._sum.amount     ?? 0) -
    Number(expenseSum._sum.amount    ?? 0) +
    Number(transferInSum._sum.amount ?? 0) -
    Number(transferOutSum._sum.amount ?? 0) -
    Number(externalSum._sum.amount   ?? 0) +
    Number(adjustmentSum._sum.amount ?? 0)
  )
}

function revalidateAll(walletIds: (string | null)[]) {
  revalidatePath("/dashboard")
  revalidatePath("/income")
  revalidatePath("/expense")
  if (walletIds.some(Boolean)) {
    revalidatePath("/wallet")
  }
}

// ─── Queries ──────────────────────────────────────────────────────

export const getSummary = cache(async () => {
  const user = await requireAuth()

  const nowUTC    = new Date()
  const wibOffset = 7 * 60 * 60 * 1000
  const nowWIB    = new Date(nowUTC.getTime() + wibOffset)

  const startOfWeek = new Date(nowWIB)
  const day  = startOfWeek.getUTCDay()
  const diff = day === 0 ? -6 : 1 - day
  startOfWeek.setUTCDate(nowWIB.getUTCDate() + diff)
  startOfWeek.setUTCHours(0, 0, 0, 0)
  const startOfWeekUTC = new Date(startOfWeek.getTime() - wibOffset)

  const startOfTodayWIB = new Date(nowWIB)
  startOfTodayWIB.setUTCHours(0, 0, 0, 0)
  const startOfTodayUTC = new Date(startOfTodayWIB.getTime() - wibOffset)

  const endOfTodayWIB = new Date(nowWIB)
  endOfTodayWIB.setUTCHours(23, 59, 59, 999)
  const endOfTodayUTC = new Date(endOfTodayWIB.getTime() - wibOffset)

  const startOfMonth    = new Date(Date.UTC(nowWIB.getUTCFullYear(), nowWIB.getUTCMonth(), 1))
  const startOfMonthUTC = new Date(startOfMonth.getTime() - wibOffset)

  const [
    incomeResult,
    expenseResult,
    expenseWeekResult,
    expenseMonthResult,
    incomeWeekResult,
    expenseTodayResult,
  ] = await Promise.all([
    prisma.transaction.aggregate({ where: { userId: user.id, type: "income" },  _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { userId: user.id, type: "expense" }, _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { userId: user.id, type: "expense", transactionDate: { gte: startOfWeekUTC } },  _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { userId: user.id, type: "expense", transactionDate: { gte: startOfMonthUTC } }, _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { userId: user.id, type: "income",  transactionDate: { gte: startOfWeekUTC } },  _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { userId: user.id, type: "expense", transactionDate: { gte: startOfTodayUTC, lte: endOfTodayUTC } }, _sum: { amount: true } }),
  ])

  const totalIncome    = Number(incomeResult._sum.amount       || 0)
  const totalExpense   = Number(expenseResult._sum.amount      || 0)
  const profit         = totalIncome - totalExpense
  const expenseThisWeek  = Number(expenseWeekResult._sum.amount  || 0)
  const expenseThisMonth = Number(expenseMonthResult._sum.amount || 0)
  const incomeThisWeek   = Number(incomeWeekResult._sum.amount   || 0)
  const expenseToday     = Number(expenseTodayResult._sum.amount || 0)

  return { totalIncome, totalExpense, profit, expenseThisWeek, expenseThisMonth, incomeThisWeek, expenseToday }
})

export const getRecentTransactions = cache(async (limit = 10): Promise<TransactionData[]> => {
  const user = await requireAuth()
  const transactions = await prisma.transaction.findMany({
    where:   { userId: user.id },
    orderBy: { transactionDate: "desc" },
    take:    limit,
  })
  return transactions.map(toTransactionData)
})

export async function getTransactionsByType(type: "income" | "expense"): Promise<TransactionData[]> {
  const user = await requireAuth()
  const transactions = await prisma.transaction.findMany({
    where:   { userId: user.id, type },
    orderBy: { transactionDate: "desc" },
  })
  return transactions.map(toTransactionData)
}

// ─── Create ───────────────────────────────────────────────────────

export async function createTransaction(data: z.infer<typeof transactionSchema>) {
  const user = await requireAuth()

  try {
    const v = transactionSchema.parse(data)

    /*
     * Hanya operasi expense dengan wallet yang butuh Serializable isolation.
     * Income dan transaksi tanpa wallet tidak menyentuh saldo wallet,
     * sehingga tidak ada race condition yang perlu dicegah.
     */
    const needsSerializable = v.type === "expense" && Boolean(v.walletId)

    const transaction = await withSerializableRetry(() =>
      prisma.$transaction(
        async (tx) => {
          // 1. Validasi wallet
          if (v.walletId) {
            const wallet = await tx.wallet.findFirst({
              where: { id: v.walletId, userId: user.id, status: "active" },
            })
            if (!wallet) throw new Error("Wallet tidak ditemukan atau tidak aktif")
          }

          // 2. Untuk expense dengan wallet — cek saldo atomic
          if (v.type === "expense" && v.walletId) {
            const balance = await computeBalanceInTx(tx, v.walletId)
            if (balance < v.amount) {
              throw new Error(
                `Saldo tidak cukup. Tersedia: Rp ${balance.toLocaleString("id-ID")}`
              )
            }
          }

          // 3. Insert
          return tx.transaction.create({
            data: {
              type:            v.type,
              description:     v.description,
              amount:          v.amount,
              transactionDate: v.transactionDate,
              userId:          user.id,
              walletId:        v.walletId ?? null,
            },
          })
        },
        /*
         * Serializable isolation untuk expense dengan wallet:
         * mencegah dua pengeluaran bersamaan dari wallet yang sama
         * melewati cek saldo dan membuat saldo negatif.
         *
         * PostgreSQL akan mendeteksi konflik dan melempar
         * SerializationFailure (40001) yang di-retry oleh withSerializableRetry.
         *
         * Income dan transaksi tanpa wallet memakai default (ReadCommitted)
         * karena tidak ada invariant saldo yang perlu dijaga.
         */
        needsSerializable
          ? { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
          : undefined
      )
    )

    revalidateAll([v.walletId ?? null])
    return { success: true, transaction: toTransactionData(transaction) }
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, error: error.issues[0].message }
    if (error instanceof Error)      return { success: false, error: error.message }
    return { success: false, error: "Gagal membuat transaksi" }
  }
}

// ─── Update ───────────────────────────────────────────────────────

export async function updateTransaction(
  id: string,
  data: z.infer<typeof transactionSchema>
) {
  const user = await requireAuth()

  try {
    const v = transactionSchema.parse(data)

    /*
     * updateTransaction SELALU menggunakan Serializable isolation.
     *
     * Alasan: isolation level harus ditentukan sebelum masuk $transaction,
     * tapi wallet lama (existingWalletId) baru diketahui setelah membaca
     * existing di dalam tx. Daripada under-protect dengan conditional
     * yang bisa miss edge case, kita selalu aktifkan Serializable.
     *
     * Ini sedikit lebih berat untuk transaksi tanpa wallet, tapi
     * menjamin correctness untuk semua kombinasi — termasuk F-01
     * (income(A)→expense(B)) yang ditemukan di audit Stage 2D.1.
     */
    let oldWalletId: string | null = null

    const transaction = await withSerializableRetry(() =>
      prisma.$transaction(
        async (tx) => {
          // ── 1. Ambil transaksi lama (dalam tx) ─────────────────────
          const existing = await tx.transaction.findFirst({
            where: { id, userId: user.id },
          })
          if (!existing) throw new Error("Transaksi tidak ditemukan")

          oldWalletId = existing.walletId ?? null

          const existingWalletId = existing.walletId ?? null
          const existingType     = existing.type
          const existingAmount   = Number(existing.amount)
          const newWalletId      = v.walletId ?? null
          const newType          = v.type
          const newAmount        = v.amount

          // ── 2. Validasi wallet baru (jika ada) ──────────────────────
          if (newWalletId) {
            const wallet = await tx.wallet.findFirst({
              where: { id: newWalletId, userId: user.id, status: "active" },
            })
            if (!wallet) throw new Error("Wallet tidak ditemukan atau tidak aktif")
          }

          // ── 3. Hitung saldo semua wallet terdampak ──────────────────
          //
          // Kita membaca saldo setiap wallet yang terdampak di dalam transaksi
          // Serializable ini. Pembacaan ini adalah kunci untuk membuat PostgreSQL
          // mendeteksi konflik R-W dengan operasi concurrent di wallet yang sama.
          //
          // Untuk setiap wallet yang terdampak, hitung saldo sebelum update
          // ("raw balance" dari DB saat ini), lalu simulasikan dampak update:
          //   - Kontribusi lama dihapus
          //   - Kontribusi baru ditambahkan
          //
          // Kemudian validasi bahwa saldo akhir tidak negatif.
          //
          // contribution(type, amount):
          //   income  → +amount
          //   expense → -amount

          const walletSet = new Set<string>()
          if (existingWalletId) walletSet.add(existingWalletId)
          if (newWalletId)      walletSet.add(newWalletId)

          if (walletSet.size > 0) {
            // Baca saldo semua wallet terdampak secara paralel di dalam tx
            const balanceMap = new Map<string, number>()
            await Promise.all(
              Array.from(walletSet).map(async (wid) => {
                const bal = await computeBalanceInTx(tx, wid)
                balanceMap.set(wid, bal)
              })
            )

            // Simulasikan dampak update untuk setiap wallet
            for (const wid of walletSet) {
              let balance = balanceMap.get(wid)!

              // Hapus kontribusi lama (reversal)
              if (wid === existingWalletId) {
                balance -= existingType === "income" ? existingAmount : -existingAmount
                // income lama dihapus → saldo turun sebesar existingAmount
                // expense lama dihapus → saldo naik sebesar existingAmount
              }

              // Tambahkan kontribusi baru
              if (wid === newWalletId) {
                balance += newType === "income" ? newAmount : -newAmount
                // income baru → saldo naik
                // expense baru → saldo turun
              }

              // Validasi: saldo akhir tidak boleh negatif
              if (balance < 0) {
                const walletLabel = wid === existingWalletId ? "wallet lama" : "wallet tujuan"
                const currentBal  = balanceMap.get(wid)!
                throw new Error(
                  `Saldo ${walletLabel} tidak cukup. ` +
                  `Tersedia: Rp ${currentBal.toLocaleString("id-ID")}`
                )
              }
            }
          }

          // ── 4. Update ───────────────────────────────────────────────
          return tx.transaction.update({
            where: { id },
            data: {
              type:            newType,
              description:     v.description,
              amount:          newAmount,
              transactionDate: v.transactionDate,
              walletId:        newWalletId,
            },
          })
        },
        /*
         * Gunakan Serializable jika ada wallet terdampak.
         * needsSerializable dievaluasi berdasarkan v.walletId (wallet baru).
         * Wallet lama (existingWalletId) diketahui di dalam tx, namun kita
         * tidak bisa menentukan isolation level SETELAH masuk tx.
         *
         * Solusi: Serializable diaktifkan jika wallet baru ada. Untuk kasus
         * dimana HANYA wallet lama yang terdampak (expense→tanpa wallet),
         * kita tetap aktifkan Serializable jika wallet lama diketahui.
         * Karena wallet lama tidak diketahui di luar tx, kita selalu aktifkan
         * Serializable jika ada kemungkinan wallet terlibat.
         *
         * Untuk income/expense tanpa wallet sama sekali (baik lama maupun baru),
         * tidak ada invariant saldo yang bisa dilanggar — Serializable tidak
         * diperlukan tapi tidak berbahaya jika diterapkan.
         *
         * Kita pakai strategi konservatif: Serializable SELALU aktif.
         * Ini sedikit lebih berat untuk transaksi tanpa wallet, tapi
         * menjamin correctness untuk semua kombinasi.
         */
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      )
    )

    // revalidate setelah commit — wallet lama dan baru
    revalidateAll([v.walletId ?? null, oldWalletId])
    return { success: true, transaction: toTransactionData(transaction) }
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, error: error.issues[0].message }
    if (error instanceof Error)      return { success: false, error: error.message }
    return { success: false, error: "Gagal mengupdate transaksi" }
  }
}

// ─── Delete ───────────────────────────────────────────────────────

export async function deleteTransaction(id: string) {
  const user = await requireAuth()

  try {
    let deletedWalletId: string | null = null

    /*
     * Gunakan Serializable + retry karena delete income bersamaan dengan
     * create expense dari wallet yang sama dapat menyebabkan expense lolos
     * cek saldo berdasarkan income yang sebentar lagi dihapus (Skenario B
     * dari audit Stage 2C).
     *
     * Dengan Serializable, PostgreSQL akan mendeteksi konflik antara
     * transaksi yang membaca saldo (createTransaction) dan transaksi yang
     * mengubah data yang dibaca (deleteTransaction), lalu abort salah satu.
     */
    await withSerializableRetry(() =>
      prisma.$transaction(
        async (tx) => {
          // ownership check dan delete dalam satu transaksi
          const existing = await tx.transaction.findFirst({
            where: { id, userId: user.id },
          })
          if (!existing) throw new Error("Transaksi tidak ditemukan")

          deletedWalletId = existing.walletId ?? null

          await tx.transaction.delete({ where: { id } })
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      )
    )

    revalidateAll([deletedWalletId])
    return { success: true }
  } catch (error) {
    if (error instanceof Error) return { success: false, error: error.message }
    return { success: false, error: "Gagal menghapus transaksi" }
  }
}

// ─── Misc ─────────────────────────────────────────────────────────

export async function getTransaction(id: string): Promise<TransactionData | null> {
  const user = await requireAuth()
  const transaction = await prisma.transaction.findFirst({ where: { id, userId: user.id } })
  if (!transaction) return null
  return toTransactionData(transaction)
}

export const getBalanceTimeline = cache(async () => {
  const user = await requireAuth()

  const transactions = await prisma.transaction.findMany({
    where:   { userId: user.id },
    orderBy: { transactionDate: "asc" },
    select:  { type: true, amount: true, transactionDate: true },
  })

  if (!transactions.length) return []

  const dailyNet = new Map<string, number>()
  for (const t of transactions) {
    const key = t.transactionDate.toISOString().slice(0, 10)
    const val = Number(t.amount) * (t.type === "income" ? 1 : -1)
    dailyNet.set(key, (dailyNet.get(key) ?? 0) + val)
  }

  const firstDate = transactions[0].transactionDate.toISOString().slice(0, 10)
  const lastDate  = new Date().toISOString().slice(0, 10)
  const cur       = new Date(`${firstDate}T00:00:00.000Z`)
  const end       = new Date(`${lastDate}T00:00:00.000Z`)
  const timeline: Array<{ date: string; label: string; balance: number }> = []
  let balance = 0

  while (cur <= end) {
    const date = cur.toISOString().slice(0, 10)
    balance += dailyNet.get(date) ?? 0
    timeline.push({
      date,
      label: new Date(`${date}T12:00:00.000Z`).toLocaleDateString("id-ID", {
        day: "numeric", month: "short", year: "numeric",
      }),
      balance,
    })
    cur.setUTCDate(cur.getUTCDate() + 1)
  }

  return timeline
})

export const getWeeklyData = cache(async () => {
  const user = await requireAuth()
  const weeks = []

  for (let i = 11; i >= 0; i--) {
    const endDate = new Date()
    endDate.setDate(endDate.getDate() - i * 7)
    endDate.setHours(23, 59, 59, 999)
    const startDate = new Date(endDate)
    startDate.setDate(startDate.getDate() - 6)
    startDate.setHours(0, 0, 0, 0)

    const [income, expense] = await Promise.all([
      prisma.transaction.aggregate({
        where: { userId: user.id, type: "income",  transactionDate: { gte: startDate, lte: endDate } },
        _sum:  { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId: user.id, type: "expense", transactionDate: { gte: startDate, lte: endDate } },
        _sum:  { amount: true },
      }),
    ])

    weeks.push({
      label:   endDate.toLocaleDateString("id-ID", { month: "short", day: "numeric" }),
      income:  Number(income._sum.amount  || 0),
      expense: Number(expense._sum.amount || 0),
    })
  }

  return weeks
})
