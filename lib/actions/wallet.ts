"use server"

import { prisma } from "@/lib/prisma"
import { requireAuth } from "@/lib/session"
import { revalidatePath } from "next/cache"
import { z } from "zod"
import { cache } from "react"
import {
  createWalletSchema,
  updateWalletSchema,
  createInternalTransferSchema,
  createExternalTransferSchema,
  createAdjustmentSchema,
} from "@/lib/validations/wallet"
import { computeWalletBalance, computeWalletBalances } from "@/lib/wallet-utils"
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

// ─── Queries ──────────────────────────────────────────────────────

/** Ambil semua wallet aktif milik user beserta saldo */
export const getWallets = cache(async (): Promise<WalletWithBalance[]> => {
  const user = await requireAuth()

  const wallets = await prisma.wallet.findMany({
    where:   { userId: user.id, status: "active" },
    orderBy: { createdAt: "asc" },
  })

  if (wallets.length === 0) return []

  const ids      = wallets.map(w => w.id)
  const balances = await computeWalletBalances(ids)

  // Hitung jumlah transaksi per wallet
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

/** Ambil satu wallet by id (ownership check) */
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

/** Ambil semua wallet (termasuk arsip) untuk dropdown */
export const getAllWallets = cache(async (): Promise<WalletData[]> => {
  const user = await requireAuth()

  const wallets = await prisma.wallet.findMany({
    where:   { userId: user.id },
    orderBy: [{ status: "asc" }, { createdAt: "asc" }],
  })

  return wallets.map(toWalletData)
})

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

    revalidatePath("/wallet")
    revalidatePath("/dashboard")
    return { success: true, wallet: toWalletData(wallet) }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: "Gagal membuat wallet" }
  }
}

export async function updateWallet(id: string, input: z.infer<typeof updateWalletSchema>) {
  const user = await requireAuth()

  try {
    const data = updateWalletSchema.parse(input)

    const existing = await prisma.wallet.findFirst({
      where: { id, userId: user.id },
    })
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

    revalidatePath("/wallet")
    return { success: true, wallet: toWalletData(wallet) }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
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

    await prisma.wallet.update({
      where: { id },
      data:  { status: "archived" },
    })

    revalidatePath("/wallet")
    revalidatePath("/dashboard")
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

    await prisma.wallet.update({
      where: { id },
      data:  { status: "active" },
    })

    revalidatePath("/wallet")
    revalidatePath("/dashboard")
    return { success: true }
  } catch {
    return { success: false, error: "Gagal memulihkan wallet" }
  }
}

// ─── Internal Transfer ────────────────────────────────────────────

export async function createInternalTransfer(
  input: z.infer<typeof createInternalTransferSchema>
) {
  const user = await requireAuth()

  try {
    const data = createInternalTransferSchema.parse(input)

    // Ownership check: kedua wallet harus milik user
    const [fromWallet, toWallet] = await Promise.all([
      prisma.wallet.findFirst({ where: { id: data.fromWalletId, userId: user.id, status: "active" } }),
      prisma.wallet.findFirst({ where: { id: data.toWalletId,   userId: user.id, status: "active" } }),
    ])
    if (!fromWallet) return { success: false, error: "Wallet asal tidak ditemukan" }
    if (!toWallet)   return { success: false, error: "Wallet tujuan tidak ditemukan" }

    // Cek saldo cukup
    const fromBalance = await computeWalletBalance(data.fromWalletId)
    if (fromBalance < data.amount) {
      return { success: false, error: `Saldo tidak cukup. Saldo tersedia: Rp ${fromBalance.toLocaleString("id-ID")}` }
    }

    const transfer = await prisma.walletTransfer.create({
      data: {
        userId:       user.id,
        fromWalletId: data.fromWalletId,
        toWalletId:   data.toWalletId,
        amount:       data.amount,
        note:         data.note ?? null,
        transferDate: data.transferDate,
      },
    })

    revalidatePath("/wallet")
    revalidatePath("/dashboard")
    return { success: true, transfer: toTransferData(transfer) }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: "Gagal membuat transfer" }
  }
}

// ─── External Transfer ────────────────────────────────────────────

export async function createExternalTransfer(
  input: z.infer<typeof createExternalTransferSchema>
) {
  const user = await requireAuth()

  try {
    const data = createExternalTransferSchema.parse(input)

    const wallet = await prisma.wallet.findFirst({
      where: { id: data.walletId, userId: user.id, status: "active" },
    })
    if (!wallet) return { success: false, error: "Wallet tidak ditemukan" }

    // Cek saldo cukup
    const balance = await computeWalletBalance(data.walletId)
    if (balance < data.amount) {
      return { success: false, error: `Saldo tidak cukup. Saldo tersedia: Rp ${balance.toLocaleString("id-ID")}` }
    }

    const transfer = await prisma.externalTransfer.create({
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

    revalidatePath("/wallet")
    return { success: true, transfer: toExternalData(transfer) }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: "Gagal mencatat transfer eksternal" }
  }
}

export async function deleteExternalTransfer(id: string) {
  const user = await requireAuth()

  try {
    const existing = await prisma.externalTransfer.findFirst({
      where: { id, userId: user.id },
    })
    if (!existing) return { success: false, error: "Transfer tidak ditemukan" }

    await prisma.externalTransfer.delete({ where: { id } })

    revalidatePath("/wallet")
    return { success: true }
  } catch {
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

    const wallet = await prisma.wallet.findFirst({
      where: { id: data.walletId, userId: user.id },
    })
    if (!wallet) return { success: false, error: "Wallet tidak ditemukan" }

    // Hitung saldo sekarang sebagai balanceBefore
    const balanceBefore = await computeWalletBalance(data.walletId)
    const balanceAfter  = data.actualBalance
    const amount        = balanceAfter - balanceBefore

    if (amount === 0) {
      return { success: false, error: "Saldo sudah sama, tidak perlu penyesuaian" }
    }

    const adjustment = await prisma.balanceAdjustment.create({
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

    revalidatePath("/wallet")
    return { success: true, adjustment: toAdjustmentData(adjustment) }
  } catch (error) {
    if (error instanceof z.ZodError) {
      return { success: false, error: error.issues[0].message }
    }
    return { success: false, error: "Gagal menyimpan penyesuaian saldo" }
  }
}

// ─── Wallet Activity (untuk history page) ────────────────────────

export async function getWalletActivity(walletId: string, limit = 50) {
  const user = await requireAuth()

  // Ownership check
  const wallet = await prisma.wallet.findFirst({
    where: { id: walletId, userId: user.id },
  })
  if (!wallet) return { success: false, error: "Wallet tidak ditemukan", data: [] }

  // Ambil semua aktivitas paralel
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

  // Normalize ke WalletActivity format
  type Act = {
    id: string; type: string; amount: number; signed: number
    description: string; date: Date; note?: string | null
    relatedId?: string; relatedWallet?: { id: string; name: string; icon: string | null; color: string | null } | null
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

  // Sort by date descending, ambil limit
  activities.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

  return { success: true, data: activities.slice(0, limit) }
}
