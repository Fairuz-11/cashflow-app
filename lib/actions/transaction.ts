"use server"

import { prisma } from "@/lib/prisma"
import type { Transaction } from "@prisma/client"
import { requireAuth } from "@/lib/session"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { TransactionData } from "@/types/transaction"
import { transactionSchema } from "@/lib/validations/transaction"
import { cache } from "react"

// Helper: cast Prisma result ke TransactionData
function toTransactionData(t: Transaction): TransactionData {
  return {
    ...t,
    type: t.type as "income" | "expense",
    amount: Number(t.amount),
    walletId: t.walletId ?? null,
  }
}

// Get summary (total income, expense, profit) - cached per request
export const getSummary = cache(async () => {
  const user = await requireAuth()

  // Gunakan zona waktu WIB (UTC+7)
  const nowUTC = new Date()
  const wibOffset = 7 * 60 * 60 * 1000
  const nowWIB = new Date(nowUTC.getTime() + wibOffset)

  // Awal minggu ini (Senin) dalam WIB
  const startOfWeek = new Date(nowWIB)
  const day = startOfWeek.getUTCDay()
  const diff = day === 0 ? -6 : 1 - day // Senin = 1
  startOfWeek.setUTCDate(nowWIB.getUTCDate() + diff)
  startOfWeek.setUTCHours(0, 0, 0, 0)
  // Konversi kembali ke UTC untuk query database
  const startOfWeekUTC = new Date(startOfWeek.getTime() - wibOffset)

  // Awal hari ini dalam WIB
  const startOfTodayWIB = new Date(nowWIB)
  startOfTodayWIB.setUTCHours(0, 0, 0, 0)
  const startOfTodayUTC = new Date(startOfTodayWIB.getTime() - wibOffset)

  // Akhir hari ini dalam WIB
  const endOfTodayWIB = new Date(nowWIB)
  endOfTodayWIB.setUTCHours(23, 59, 59, 999)
  const endOfTodayUTC = new Date(endOfTodayWIB.getTime() - wibOffset)

  // Awal bulan ini dalam WIB
  const startOfMonth = new Date(Date.UTC(nowWIB.getUTCFullYear(), nowWIB.getUTCMonth(), 1, 0, 0, 0, 0))
  const startOfMonthUTC = new Date(startOfMonth.getTime() - wibOffset)

  const [
    incomeResult,
    expenseResult,
    expenseWeekResult,
    expenseMonthResult,
    incomeWeekResult,
    expenseTodayResult,
  ] = await Promise.all([
    prisma.transaction.aggregate({
      where: { userId: user.id, type: "income" },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { userId: user.id, type: "expense" },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: {
        userId: user.id,
        type: "expense",
        transactionDate: { gte: startOfWeekUTC },
      },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: {
        userId: user.id,
        type: "expense",
        transactionDate: { gte: startOfMonthUTC },
      },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: {
        userId: user.id,
        type: "income",
        transactionDate: { gte: startOfWeekUTC },
      },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: {
        userId: user.id,
        type: "expense",
        transactionDate: { gte: startOfTodayUTC, lte: endOfTodayUTC },
      },
      _sum: { amount: true },
    }),
  ])

  const totalIncome = Number(incomeResult._sum.amount || 0)
  const totalExpense = Number(expenseResult._sum.amount || 0)
  const profit = totalIncome - totalExpense
  const expenseThisWeek = Number(expenseWeekResult._sum.amount || 0)
  const expenseThisMonth = Number(expenseMonthResult._sum.amount || 0)
  const incomeThisWeek = Number(incomeWeekResult._sum.amount || 0)
  const expenseToday = Number(expenseTodayResult._sum.amount || 0)

  return { totalIncome, totalExpense, profit, expenseThisWeek, expenseThisMonth, incomeThisWeek, expenseToday }
})

// Get recent transactions - cached per request
export const getRecentTransactions = cache(async (limit: number = 10): Promise<TransactionData[]> => {
  const user = await requireAuth()

  const transactions = await prisma.transaction.findMany({
    where: { userId: user.id },
    orderBy: { transactionDate: "desc" },
    take: limit,
  })

  return transactions.map(toTransactionData)
})

// Get all transactions by type
export async function getTransactionsByType(type: "income" | "expense"): Promise<TransactionData[]> {
  const user = await requireAuth()

  const transactions = await prisma.transaction.findMany({
    where: { userId: user.id, type },
    orderBy: { transactionDate: "desc" },
  })

  return transactions.map(toTransactionData)
}

// Create transaction
export async function createTransaction(data: z.infer<typeof transactionSchema>) {
  const user = await requireAuth()

  try {
    const validatedData = transactionSchema.parse(data)

    // Validasi wallet ownership jika walletId disertakan
    if (validatedData.walletId) {
      const wallet = await prisma.wallet.findFirst({
        where: { id: validatedData.walletId, userId: user.id, status: "active" },
      })
      if (!wallet) {
        return { success: false, error: "Wallet tidak ditemukan atau tidak aktif" }
      }
    }

    const transaction = await prisma.transaction.create({
      data: {
        type:            validatedData.type,
        description:     validatedData.description,
        amount:          validatedData.amount,
        transactionDate: validatedData.transactionDate,
        userId:          user.id,
        walletId:        validatedData.walletId ?? null,
      },
    })

    revalidatePath("/dashboard")
    revalidatePath("/income")
    revalidatePath("/expense")
    if (validatedData.walletId) revalidatePath("/wallet")

    return { success: true, transaction: toTransactionData(transaction) }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: "Gagal membuat transaksi" }
  }
}

// Update transaction
export async function updateTransaction(
  id: string,
  data: z.infer<typeof transactionSchema>
) {
  const user = await requireAuth()

  try {
    const validatedData = transactionSchema.parse(data)

    const existingTransaction = await prisma.transaction.findFirst({
      where: { id, userId: user.id },
    })

    if (!existingTransaction) {
      return { success: false, error: "Transaksi tidak ditemukan" }
    }

    // Validasi wallet baru jika disertakan
    if (validatedData.walletId) {
      const wallet = await prisma.wallet.findFirst({
        where: { id: validatedData.walletId, userId: user.id, status: "active" },
      })
      if (!wallet) {
        return { success: false, error: "Wallet tidak ditemukan atau tidak aktif" }
      }
    }

    // Validasi saldo untuk expense:
    // Jika expense dan ada wallet tujuan, cek apakah saldo cukup
    // dengan memperhitungkan bahwa transaksi lama sedang dimodifikasi.
    if (validatedData.type === "expense" && validatedData.walletId) {
      const targetWalletId = validatedData.walletId

      // Hitung saldo wallet target tanpa transaksi yang sedang diedit
      const { computeWalletBalance } = await import("@/lib/wallet-utils")
      let currentBalance = await computeWalletBalance(targetWalletId)

      // Jika transaksi lama adalah expense dari wallet yang sama,
      // kembalikan dampaknya ke saldo sebelum menghitung ulang
      if (
        existingTransaction.type === "expense" &&
        existingTransaction.walletId === targetWalletId
      ) {
        currentBalance += Number(existingTransaction.amount)
      }

      // Jika transaksi lama adalah income ke wallet yang sama,
      // kurangi dulu dampaknya
      if (
        existingTransaction.type === "income" &&
        existingTransaction.walletId === targetWalletId
      ) {
        currentBalance -= Number(existingTransaction.amount)
      }

      if (currentBalance < validatedData.amount) {
        return {
          success: false,
          error: `Saldo tidak cukup. Tersedia: Rp ${currentBalance.toLocaleString("id-ID")}`,
        }
      }
    }

    const transaction = await prisma.transaction.update({
      where: { id },
      data: {
        type:            validatedData.type,
        description:     validatedData.description,
        amount:          validatedData.amount,
        transactionDate: validatedData.transactionDate,
        walletId:        validatedData.walletId ?? null,
      },
    })

    revalidatePath("/dashboard")
    revalidatePath("/income")
    revalidatePath("/expense")
    if (existingTransaction.walletId) revalidatePath("/wallet")
    if (validatedData.walletId)       revalidatePath("/wallet")

    return { success: true, transaction: toTransactionData(transaction) }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: "Gagal mengupdate transaksi" }
  }
}

// Delete transaction
export async function deleteTransaction(id: string) {
  const user = await requireAuth()

  try {
    const existingTransaction = await prisma.transaction.findFirst({
      where: { id, userId: user.id },
    })

    if (!existingTransaction) {
      return { success: false, error: "Transaksi tidak ditemukan" }
    }

    await prisma.transaction.delete({ where: { id } })

    revalidatePath("/dashboard")
    revalidatePath("/income")
    revalidatePath("/expense")
    if (existingTransaction.walletId) revalidatePath("/wallet")

    return { success: true }
  } catch {
    return { success: false, error: "Gagal menghapus transaksi" }
  }
}

// Get single transaction
export async function getTransaction(id: string): Promise<TransactionData | null> {
  const user = await requireAuth()

  const transaction = await prisma.transaction.findFirst({
    where: { id, userId: user.id },
  })

  if (!transaction) return null

  return toTransactionData(transaction)
}

// Get daily cumulative net balance for the cashflow chart, from the first transaction to today.
export const getBalanceTimeline = cache(async () => {
  const user = await requireAuth()

  const transactions = await prisma.transaction.findMany({
    where: { userId: user.id },
    orderBy: { transactionDate: "asc" },
    select: { type: true, amount: true, transactionDate: true },
  })

  if (transactions.length === 0) return []

  const dailyNet = new Map<string, number>()
  for (const transaction of transactions) {
    const dateKey = transaction.transactionDate.toISOString().slice(0, 10)
    const signedAmount = Number(transaction.amount) * (transaction.type === "income" ? 1 : -1)
    dailyNet.set(dateKey, (dailyNet.get(dateKey) ?? 0) + signedAmount)
  }

  const firstDate = transactions[0].transactionDate.toISOString().slice(0, 10)
  const today = new Date()
  const lastDate = today.toISOString().slice(0, 10)
  const currentDate = new Date(`${firstDate}T00:00:00.000Z`)
  const endDate = new Date(`${lastDate}T00:00:00.000Z`)
  const timeline: Array<{ date: string; label: string; balance: number }> = []
  let balance = 0

  while (currentDate <= endDate) {
    const date = currentDate.toISOString().slice(0, 10)
    balance += dailyNet.get(date) ?? 0
    timeline.push({
      date,
      label: new Date(`${date}T12:00:00.000Z`).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }),
      balance,
    })
    currentDate.setUTCDate(currentDate.getUTCDate() + 1)
  }

  return timeline
})

// Get weekly data for chart - cached per request
export const getWeeklyData = cache(async () => {
  const user = await requireAuth()

  // Get last 12 weeks of data (untuk support filter 3 months)
  const weeks = []
  for (let i = 11; i >= 0; i--) {
    const endDate = new Date()
    endDate.setDate(endDate.getDate() - (i * 7))
    endDate.setHours(23, 59, 59, 999)
    
    const startDate = new Date(endDate)
    startDate.setDate(startDate.getDate() - 6)
    startDate.setHours(0, 0, 0, 0)

    const [income, expense] = await Promise.all([
      prisma.transaction.aggregate({
        where: {
          userId: user.id,
          type: "income",
          transactionDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          userId: user.id,
          type: "expense",
          transactionDate: {
            gte: startDate,
            lte: endDate,
          },
        },
        _sum: { amount: true },
      }),
    ])

    weeks.push({
      label: endDate.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' }),
      income: Number(income._sum.amount || 0),
      expense: Number(expense._sum.amount || 0),
    })
  }

  return weeks
})
