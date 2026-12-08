"use server"

import { prisma } from "@/lib/prisma"
import { Prisma } from "@prisma/client"
import { requireAuth } from "@/lib/session"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { cache } from "react"
import {
  createWalletSchema,
  updateWalletSchema,
  createInternalTransferSchema,
  updateInternalTransferSchema,
  createExternalTransferSchema,
  createAdjustmentSchema,
} from "@/lib/validations/wallet"
import { computeWalletBalance, computeWalletBalances } from "@/lib/wallet-utils"
import { withSerializableRetry } from "@/lib/concurrency"
import type {
  WalletData,
  WalletWithBalance,
  WalletTransferData,
  ExternalTransferData,
  BalanceAdjustmentData,
  WalletStatus,
  WalletType,
} from "@/types/wallet"
import type { Wallet, WalletTransfer, ExternalTransfer, BalanceAdjustment } from "@prisma/client"

// ─── Helpers ──────────────────────────────────────────────────────

function toWalletData(w: Wallet): WalletData {
  return {
    ...w,
    type:           w.type as WalletType,
    status:         w.status as WalletStatus,
    icon:           w.icon ?? null,
    color:          w.color ?? null,
    initialBalance: Number(w.initialBalance),
  }
}

function toTransferData(t: WalletTransfer): WalletTransferData {
  return {
    ...t,
    amount: Number(t.amount),
    note:   t.note ?? null,
  }
}

function toExternalData(e: ExternalTransfer): ExternalTransferData {
  return {
    ...e,
    amount:    Number(e.amount),
    note:      e.note ?? null,
    reference: e.reference ?? null,
  }
}

function toAdjustmentData(a: BalanceAdjustment): BalanceAdjustmentData {
  return {
    ...a,
    amount:        Number(a.amount),
    balanceBefore: Number(a.balanceBefore),
    balanceAfter:  Number(a.balanceAfter),
  }
}

/** Revalidate semua path yang terpengaruh perubahan wallet */
function revalidateWalletPaths(extraPaths: string[] = []) {
  revalidatePath("/wallet")
  revalidatePath("/dashboard")
  for (const p of extraPaths) revalidatePath(p)
}

// ─── Queries ──────────────────────────────────────────────────────

export const getWallets = cache(async (): Promise<WalletWithBalance[]> => {
  const user = await requireAuth()

  const wallets = await prisma.wallet.findMany({
    where:   { userId: user.id, status: "active" },
    orderBy: { createdAt: "asc" },
  })

  if (wallets.length === 0) return []

  const ids      = wallets.map(w => w.id)
  const balances = await computeWalletBalances(ids)

  const txCounts = await prisma.transaction.groupBy({
    by:    ["walletId"],
    where: { walletId: { in: ids } },
    _count: true,
  })
  const countMap = new Map(txCounts.map(r => [r.walletId!, r._count]))

  return wallets.map(w => ({
    ...toWalletData(w),
    balance:          balances.get(w.id) ?? 0,
    transactionCount: countMap.get(w.id) ?? 0,
  }))
})

export async function getWalletById(id: string): Promise<WalletWithBalance | null> {
  const user = await requireAuth()

  const wallet = await prisma.wallet.findFirst({
    where: { id, userId: user.id },
  })
  if (!wallet) return null

  const balance = await computeWalletBalance(id)
  const txCount = await prisma.transaction.count({ where: { walletId: id } })

  return {
    ...toWalletData(wallet),
    balance,
    transactionCount: txCount,
  }
}

export const getAllWallets = cache(async (): Promise<WalletData[]> => {
  const user = await requireAuth()

  const wallets = await prisma.wallet.findMany({
    where:   { userId: user.id },
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
  })

  return wallets.map(toWalletData)
})

/** Ambil semua transfer internal milik user */
export async function getInternalTransfers(walletId?: string, limit = 50) {
  const user = await requireAuth()

  const where = walletId
    ? {
        userId: user.id,
        OR: [{ fromWalletId: walletId }, { toWalletId: walletId }],
      }
    : { userId: user.id }

  const transfers = await prisma.walletTransfer.findMany({
    where,
    include: {
      fromWallet: { select: { id: true, name: true, icon: true, color: true, type: true } },
      toWallet:   { select: { id: true, name: true, icon: true, color: true, type: true } },
    },
    orderBy: { transferDate: "desc" },
    take:    limit,
  })

  return transfers.map(t => ({
    ...toTransferData(t),
    fromWallet: t.fromWallet,
    toWallet:   t.toWallet,
  }))
}

// ─── Wallet CRUD ──────────────────────────────────────────────────

export async function createWallet(input: z.infer<typeof createWalletSchema>) {
  const user = await requireAuth()

  try {
    const data = createWalletSchema.parse(input)

    const wallet = await prisma.wallet.create({
      data: {
        userId:         user.id,
        name:           data.name,
        type:           data.type,
        icon:           data.icon ?? null,
        color:          data.color ?? null,
        initialBalance: data.initialBalance,
        status:         "active",
      },
    })

    revalidateWalletPaths()
    return { success: true, wallet: toWalletData(wallet) }
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, error: error.issues[0].message }
    return { success: false, error: "Gagal membuat wallet" }
  }
}

export async function updateWallet(id: string, input: z.infer<typeof updateWalletSchema>) {
  const user = await requireAuth()

  try {
    const data = updateWalletSchema.parse(input)

    const existing = await prisma.wallet.findFirst({ where: { id, userId: user.id } })
    if (!existing) return { success: false, error: "Wallet tidak ditemukan" }

    const wallet = await prisma.wallet.update({
      where: { id },
      data: {
        ...(data.name  !== undefined && { name:  data.name }),
        ...(data.type  !== undefined && { type:  data.type }),
        ...(data.icon  !== undefined && { icon:  data.icon }),
        ...(data.color !== undefined && { color: data.color }),
      },
    })

    revalidateWalletPaths()
    return { success: true, wallet: toWalletData(wallet) }
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, error: error.issues[0].message }
    return { success: false, error: "Gagal mengubah wallet" }
  }
}

export async function archiveWallet(id: string) {
  const user = await requireAuth()

  try {
    const existing = await prisma.wallet.findFirst({
      where: { id, userId: user.id, status: "active" },
    })
    if (!existing) return { success: false, error: "Wallet tidak ditemukan atau sudah diarsipkan" }

    await prisma.wallet.update({ where: { id }, data: { status: "archived" } })

    revalidateWalletPaths()
    return { success: true }
  } catch {
    return { success: false, error: "Gagal mengarsipkan wallet" }
  }
}

export async function restoreWallet(id: string) {
  const user = await requireAuth()

  try {
    const existing = await prisma.wallet.findFirst({
      where: { id, userId: user.id, status: "archived" },
    })
    if (!existing) return { success: false, error: "Wallet tidak ditemukan" }

    await prisma.wallet.update({ where: { id }, data: { status: "active" } })

    revalidateWalletPaths()
    return { success: true }
  } catch {
    return { success: false, error: "Gagal memulihkan wallet" }
  }
}

// ─── Internal Transfer ────────────────────────────────────────────
//
// FIX: Sebelumnya tidak menggunakan prisma.$transaction() sehingga ada
// race condition — dua request bisa lolos cek saldo secara bersamaan
// sebelum salah satu insert berhasil.
//
// Sekarang seluruh operasi (cek saldo + insert) dilakukan di dalam satu
// database transaction dengan serializable isolation level untuk
// mencegah race condition.

export async function createInternalTransfer(
  input: z.infer<typeof createInternalTransferSchema>
) {
  const user = await requireAuth()

  try {
    const data = createInternalTransferSchema.parse(input)

    const transfer = await withSerializableRetry(() =>
      prisma.$transaction(
        async (tx) => {
          // 1. Ownership + status check di dalam transaksi
          const [fromWallet, toWallet] = await Promise.all([
            tx.wallet.findFirst({
              where: { id: data.fromWalletId, userId: user.id, status: "active" },
            }),
            tx.wallet.findFirst({
              where: { id: data.toWalletId, userId: user.id, status: "active" },
            }),
          ])

          if (!fromWallet) throw new Error("Wallet asal tidak ditemukan atau tidak aktif")
          if (!toWallet)   throw new Error("Wallet tujuan tidak ditemukan atau tidak aktif")

          // 2. Hitung saldo real-time di dalam transaksi yang sama
          const [
            initialBal,
            incomeSum,
            expenseSum,
            transferInSum,
            transferOutSum,
            externalSum,
            adjustmentSum,
          ] = await Promise.all([
            tx.wallet.findUnique({
              where:  { id: data.fromWalletId },
              select: { initialBalance: true },
            }),
            tx.transaction.aggregate({
              where: { walletId: data.fromWalletId, type: "income" },
              _sum:  { amount: true },
            }),
            tx.transaction.aggregate({
              where: { walletId: data.fromWalletId, type: "expense" },
              _sum:  { amount: true },
            }),
            tx.walletTransfer.aggregate({
              where: { toWalletId: data.fromWalletId },
              _sum:  { amount: true },
            }),
            tx.walletTransfer.aggregate({
              where: { fromWalletId: data.fromWalletId },
              _sum:  { amount: true },
            }),
            tx.externalTransfer.aggregate({
              where: { walletId: data.fromWalletId },
              _sum:  { amount: true },
            }),
            tx.balanceAdjustment.aggregate({
              where: { walletId: data.fromWalletId },
              _sum:  { amount: true },
            }),
          ])

          const fromBalance =
            Number(initialBal?.initialBalance ?? 0) +
            Number(incomeSum._sum.amount      ?? 0) -
            Number(expenseSum._sum.amount     ?? 0) +
            Number(transferInSum._sum.amount  ?? 0) -
            Number(transferOutSum._sum.amount ?? 0) -
            Number(externalSum._sum.amount    ?? 0) +
            Number(adjustmentSum._sum.amount  ?? 0)

          if (fromBalance < data.amount) {
            throw new Error(
              `Saldo tidak cukup. Tersedia: Rp ${fromBalance.toLocaleString("id-ID")}`
            )
          }

          // 3. Insert transfer
          return tx.walletTransfer.create({
            data: {
              userId:       user.id,
              fromWalletId: data.fromWalletId,
              toWalletId:   data.toWalletId,
              amount:       data.amount,
              note:         data.note ?? null,
              transferDate: data.transferDate,
            },
          })
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      )
    )

    // Revalidate halaman wallet list + kedua halaman detail wallet yang terlibat
    revalidateWalletPaths([
      `/wallet/${data.fromWalletId}`,
      `/wallet/${data.toWalletId}`,
    ])
    return { success: true, transfer: toTransferData(transfer) }
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, error: error.issues[0].message }
    if (error instanceof Error)      return { success: false, error: error.message }
    return { success: false, error: "Gagal membuat transfer" }
  }
}

/** Update transfer internal — ubah nominal, tanggal, atau catatan */
export async function updateInternalTransfer(
  id: string,
  input: z.infer<typeof updateInternalTransferSchema>
) {
  const user = await requireAuth()

  try {
    const data = updateInternalTransferSchema.parse(input)

    /*
     * Serializable diperlukan karena update transfer mengubah saldo wallet asal.
     * Tanpa Serializable, update transfer + create expense bersamaan dari wallet
     * yang sama bisa melewati cek saldo (Skenario C dari audit Stage 2C).
     *
     * Hanya retry untuk update yang mengubah amount — update note/date tidak
     * menyentuh saldo sehingga tidak perlu Serializable secara teknis. Namun
     * kita pakai Serializable seragam agar tidak ada jalur yang terlewat.
     */
    const updated = await withSerializableRetry(() =>
      prisma.$transaction(
        async (tx) => {
          // ── 1. Ownership check (dalam tx) ──────────────────────────
          const existing = await tx.walletTransfer.findFirst({
            where: { id, userId: user.id },
          })
          if (!existing) throw new Error("Transfer tidak ditemukan")

          // ── 2. Cek saldo jika amount berubah ────────────────────────
          if (data.amount !== undefined && data.amount !== Number(existing.amount)) {
            /*
             * Hitung saldo wallet asal saat ini — termasuk transfer lama.
             * Kembalikan transfer lama (+ existing.amount) untuk mendapat
             * saldo "seolah transfer ini belum ada", lalu cek apakah
             * new amount bisa diakomodasi.
             *
             * Variabel diff dihapus (dead code dari implementasi sebelumnya).
             */
            const [
              initialBal,
              incomeSum,
              expenseSum,
              transferInSum,
              transferOutSum,
              externalSum,
              adjustmentSum,
            ] = await Promise.all([
              tx.wallet.findUnique({
                where:  { id: existing.fromWalletId },
                select: { initialBalance: true },
              }),
              tx.transaction.aggregate({ where: { walletId: existing.fromWalletId, type: "income" },  _sum: { amount: true } }),
              tx.transaction.aggregate({ where: { walletId: existing.fromWalletId, type: "expense" }, _sum: { amount: true } }),
              tx.walletTransfer.aggregate({ where: { toWalletId:   existing.fromWalletId }, _sum: { amount: true } }),
              tx.walletTransfer.aggregate({ where: { fromWalletId: existing.fromWalletId }, _sum: { amount: true } }),
              tx.externalTransfer.aggregate({ where: { walletId: existing.fromWalletId }, _sum: { amount: true } }),
              tx.balanceAdjustment.aggregate({ where: { walletId: existing.fromWalletId }, _sum: { amount: true } }),
            ])

            const currentBalance =
              Number(initialBal?.initialBalance ?? 0) +
              Number(incomeSum._sum.amount      ?? 0) -
              Number(expenseSum._sum.amount     ?? 0) +
              Number(transferInSum._sum.amount  ?? 0) -
              Number(transferOutSum._sum.amount ?? 0) -
              Number(externalSum._sum.amount    ?? 0) +
              Number(adjustmentSum._sum.amount  ?? 0)

            // Saldo setelah "kembalikan" transfer lama
            const availableBalance = currentBalance + Number(existing.amount)

            if (availableBalance < data.amount) {
              throw new Error(
                `Saldo tidak cukup. Tersedia: Rp ${availableBalance.toLocaleString("id-ID")}`
              )
            }
          }

          // ── 3. Update ───────────────────────────────────────────────
          return tx.walletTransfer.update({
            where: { id },
            data: {
              ...(data.amount       !== undefined && { amount:       data.amount }),
              ...(data.note         !== undefined && { note:         data.note ?? null }),
              ...(data.transferDate !== undefined && { transferDate: data.transferDate }),
            },
          })
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      )
    )

    revalidateWalletPaths()
    return { success: true, transfer: toTransferData(updated) }
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, error: error.issues[0].message }
    if (error instanceof Error)      return { success: false, error: error.message }
    return { success: false, error: "Gagal mengupdate transfer" }
  }
}

/** Hapus transfer internal — saldo kedua wallet otomatis ter-restore karena dihitung runtime */
export async function deleteInternalTransfer(id: string) {
  const user = await requireAuth()

  try {
    let fromWalletId: string | null = null
    let toWalletId:   string | null = null

    /*
     * Serializable diperlukan karena penghapusan transfer mengubah saldo
     * wallet tujuan (saldo turun = transfer masuk hilang). Jika wallet tujuan
     * sedang digunakan oleh expense bersamaan, expense bisa lolos cek saldo
     * berdasarkan saldo yang masih menyertakan transfer yang sebentar lagi
     * dihapus (Skenario D dari audit Stage 2C).
     *
     * Ownership check dan delete dalam satu transaksi untuk mencegah
     * TOCTOU race pada ownership check.
     */
    await withSerializableRetry(() =>
      prisma.$transaction(
        async (tx) => {
          const existing = await tx.walletTransfer.findFirst({
            where: { id, userId: user.id },
          })
          if (!existing) throw new Error("Transfer tidak ditemukan")

          fromWalletId = existing.fromWalletId
          toWalletId   = existing.toWalletId

          await tx.walletTransfer.delete({ where: { id } })
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      )
    )

    // Revalidate kedua wallet setelah commit
    revalidatePath("/wallet")
    revalidatePath("/dashboard")
    if (fromWalletId) revalidatePath(`/wallet/${fromWalletId}`)
    if (toWalletId)   revalidatePath(`/wallet/${toWalletId}`)
    return { success: true }
  } catch (error) {
    if (error instanceof Error) return { success: false, error: error.message }
    return { success: false, error: "Gagal menghapus transfer" }
  }
}

// ─── External Transfer ────────────────────────────────────────────

export async function createExternalTransfer(
  input: z.infer<typeof createExternalTransferSchema>
) {
  const user = await requireAuth()

  try {
    const data = createExternalTransferSchema.parse(input)

    const transfer = await withSerializableRetry(() =>
      prisma.$transaction(
        async (tx) => {
          const wallet = await tx.wallet.findFirst({
            where: { id: data.walletId, userId: user.id, status: "active" },
          })
          if (!wallet) throw new Error("Wallet tidak ditemukan atau tidak aktif")

          // Hitung saldo di dalam transaksi
          const [
            initialBal,
            incomeSum,
            expenseSum,
            transferInSum,
            transferOutSum,
            externalSum,
            adjustmentSum,
          ] = await Promise.all([
            tx.wallet.findUnique({ where: { id: data.walletId }, select: { initialBalance: true } }),
            tx.transaction.aggregate({ where: { walletId: data.walletId, type: "income" },  _sum: { amount: true } }),
            tx.transaction.aggregate({ where: { walletId: data.walletId, type: "expense" }, _sum: { amount: true } }),
            tx.walletTransfer.aggregate({ where: { toWalletId:   data.walletId }, _sum: { amount: true } }),
            tx.walletTransfer.aggregate({ where: { fromWalletId: data.walletId }, _sum: { amount: true } }),
            tx.externalTransfer.aggregate({ where: { walletId: data.walletId }, _sum: { amount: true } }),
            tx.balanceAdjustment.aggregate({ where: { walletId: data.walletId }, _sum: { amount: true } }),
          ])

          const balance =
            Number(initialBal?.initialBalance ?? 0) +
            Number(incomeSum._sum.amount      ?? 0) -
            Number(expenseSum._sum.amount     ?? 0) +
            Number(transferInSum._sum.amount  ?? 0) -
            Number(transferOutSum._sum.amount ?? 0) -
            Number(externalSum._sum.amount    ?? 0) +
            Number(adjustmentSum._sum.amount  ?? 0)

          if (balance < data.amount) {
            throw new Error(`Saldo tidak cukup. Tersedia: Rp ${balance.toLocaleString("id-ID")}`)
          }

          return tx.externalTransfer.create({
            data: {
              userId:       user.id,
              walletId:     data.walletId,
              amount:       data.amount,
              recipient:    data.recipient,
              note:         data.note ?? null,
              reference:    data.reference ?? null,
              transferDate: data.transferDate,
            },
          })
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      )
    )

    revalidateWalletPaths()
    return { success: true, transfer: toExternalData(transfer) }
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, error: error.issues[0].message }
    if (error instanceof Error)      return { success: false, error: error.message }
    return { success: false, error: "Gagal mencatat transfer eksternal" }
  }
}

export async function deleteExternalTransfer(id: string) {
  const user = await requireAuth()

  try {
    let walletId: string | null = null

    /*
     * Serializable + retry untuk konsistensi dengan semua operasi saldo.
     * Ownership check dan delete dalam satu transaksi mencegah TOCTOU.
     */
    await withSerializableRetry(() =>
      prisma.$transaction(
        async (tx) => {
          const existing = await tx.externalTransfer.findFirst({
            where: { id, userId: user.id },
          })
          if (!existing) throw new Error("Transfer tidak ditemukan")

          walletId = existing.walletId

          await tx.externalTransfer.delete({ where: { id } })
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      )
    )

    revalidateWalletPaths(walletId ? [`/wallet/${walletId}`] : [])
    return { success: true }
  } catch (error) {
    if (error instanceof Error) return { success: false, error: error.message }
    return { success: false, error: "Gagal menghapus transfer" }
  }
}

// ─── Balance Adjustment ───────────────────────────────────────────

export async function createBalanceAdjustment(
  input: z.infer<typeof createAdjustmentSchema>
) {
  const user = await requireAuth()

  try {
    const data = createAdjustmentSchema.parse(input)

    const adjustment = await withSerializableRetry(() =>
      prisma.$transaction(
        async (tx) => {
          /*
           * FIX 1: Tambah status: "active" — wallet archived tidak boleh
           * menerima adjustment baru. Sebelumnya hanya cek userId, tidak cek status.
           */
          const wallet = await tx.wallet.findFirst({
            where: { id: data.walletId, userId: user.id, status: "active" },
          })
          if (!wallet) {
            throw new Error("Wallet tidak ditemukan, tidak aktif, atau sudah diarsipkan")
          }

          /*
           * FIX 2: Hitung saldo di dalam transaksi yang sama (atomic).
           */
          const [
            walletRow,
            incomeSum,
            expenseSum,
            transferInSum,
            transferOutSum,
            externalSum,
            adjustmentSum,
          ] = await Promise.all([
            tx.wallet.findUnique({
              where:  { id: data.walletId },
              select: { initialBalance: true },
            }),
            tx.transaction.aggregate({
              where: { walletId: data.walletId, type: "income" },
              _sum:  { amount: true },
            }),
            tx.transaction.aggregate({
              where: { walletId: data.walletId, type: "expense" },
              _sum:  { amount: true },
            }),
            tx.walletTransfer.aggregate({
              where: { toWalletId: data.walletId },
              _sum:  { amount: true },
            }),
            tx.walletTransfer.aggregate({
              where: { fromWalletId: data.walletId },
              _sum:  { amount: true },
            }),
            tx.externalTransfer.aggregate({
              where: { walletId: data.walletId },
              _sum:  { amount: true },
            }),
            tx.balanceAdjustment.aggregate({
              where: { walletId: data.walletId },
              _sum:  { amount: true },
            }),
          ])

          const balanceBefore =
            Number(walletRow?.initialBalance      ?? 0) +
            Number(incomeSum._sum.amount          ?? 0) -
            Number(expenseSum._sum.amount         ?? 0) +
            Number(transferInSum._sum.amount      ?? 0) -
            Number(transferOutSum._sum.amount     ?? 0) -
            Number(externalSum._sum.amount        ?? 0) +
            Number(adjustmentSum._sum.amount      ?? 0)

          const balanceAfter = data.actualBalance
          const amount       = balanceAfter - balanceBefore

          if (amount === 0) {
            throw new Error("Saldo sudah sama, tidak perlu penyesuaian")
          }

          return tx.balanceAdjustment.create({
            data: {
              userId:         user.id,
              walletId:       data.walletId,
              amount,
              balanceBefore,
              balanceAfter,
              reason:         data.reason,
              adjustmentDate: data.adjustmentDate,
            },
          })
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      )
    )

    revalidateWalletPaths([`/wallet/${data.walletId}`])
    return { success: true, adjustment: toAdjustmentData(adjustment) }
  } catch (error) {
    if (error instanceof z.ZodError) return { success: false, error: error.issues[0].message }
    if (error instanceof Error)      return { success: false, error: error.message }
    return { success: false, error: "Gagal menyimpan penyesuaian saldo" }
  }
}

// ─── Wallet Activity ──────────────────────────────────────────────

export async function getWalletActivity(walletId: string, limit = 50) {
  const user = await requireAuth()

  const wallet = await prisma.wallet.findFirst({
    where: { id: walletId, userId: user.id },
  })
  if (!wallet) return { success: false, error: "Wallet tidak ditemukan", data: [] }

  const [transactions, transfersIn, transfersOut, externals, adjustments] = await Promise.all([
    prisma.transaction.findMany({
      where:   { walletId, userId: user.id },
      orderBy: { transactionDate: "desc" },
      take:    limit,
    }),
    prisma.walletTransfer.findMany({
      where:   { toWalletId: walletId, userId: user.id },
      include: { fromWallet: { select: { id: true, name: true, icon: true, color: true, type: true } } },
      orderBy: { transferDate: "desc" },
      take:    limit,
    }),
    prisma.walletTransfer.findMany({
      where:   { fromWalletId: walletId, userId: user.id },
      include: { toWallet: { select: { id: true, name: true, icon: true, color: true, type: true } } },
      orderBy: { transferDate: "desc" },
      take:    limit,
    }),
    prisma.externalTransfer.findMany({
      where:   { walletId, userId: user.id },
      orderBy: { transferDate: "desc" },
      take:    limit,
    }),
    prisma.balanceAdjustment.findMany({
      where:   { walletId, userId: user.id },
      orderBy: { adjustmentDate: "desc" },
      take:    limit,
    }),
  ])

  type Act = {
    id: string; type: string; amount: number; signed: number
    description: string; date: Date; note?: string | null
    relatedId?: string
    relatedWallet?: { id: string; name: string; icon: string | null; color: string | null } | null
  }

  const activities: Act[] = [
    ...transactions.map(t => ({
      id:          t.id,
      type:        t.type === "income" ? "income" : "expense",
      amount:      Number(t.amount),
      signed:      t.type === "income" ? Number(t.amount) : -Number(t.amount),
      description: t.description,
      date:        t.transactionDate,
      note:        null,
      relatedId:   t.id,
    })),
    ...transfersIn.map(t => ({
      id:            t.id,
      type:          "transfer_in",
      amount:        Number(t.amount),
      signed:        Number(t.amount),
      description:   `Transfer dari ${t.fromWallet.name}`,
      date:          t.transferDate,
      note:          t.note,
      relatedId:     t.id,
      relatedWallet: t.fromWallet,
    })),
    ...transfersOut.map(t => ({
      id:            t.id,
      type:          "transfer_out",
      amount:        Number(t.amount),
      signed:        -Number(t.amount),
      description:   `Transfer ke ${t.toWallet.name}`,
      date:          t.transferDate,
      note:          t.note,
      relatedId:     t.id,
      relatedWallet: t.toWallet,
    })),
    ...externals.map(e => ({
      id:          e.id,
      type:        "external_transfer",
      amount:      Number(e.amount),
      signed:      -Number(e.amount),
      description: `Transfer ke ${e.recipient}`,
      date:        e.transferDate,
      note:        e.note,
      relatedId:   e.id,
    })),
    ...adjustments.map(a => ({
      id:          a.id,
      type:        "adjustment",
      amount:      Math.abs(Number(a.amount)),
      signed:      Number(a.amount),
      description: "Penyesuaian saldo",
      date:        a.adjustmentDate,
      note:        a.reason,
      relatedId:   a.id,
    })),
  ]

  activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  return { success: true, data: activities.slice(0, limit) }
}
