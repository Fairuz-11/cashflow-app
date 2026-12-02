import { prisma } from "@/lib/prisma"

/**
 * Hitung saldo terkini sebuah wallet.
 *
 * Formula:
 *   saldo = initialBalance
 *         + SUM(income transactions)
 *         - SUM(expense transactions)
 *         + SUM(transfer masuk)
 *         - SUM(transfer keluar)
 *         - SUM(external transfers)
 *         + SUM(adjustments)   ← bisa negatif
 *
 * Hanya transaksi yang memiliki walletId (bukan null) yang dihitung.
 * Transaksi lama tanpa wallet tidak mempengaruhi saldo wallet manapun.
 */
export async function computeWalletBalance(walletId: string): Promise<number> {
  const [
    wallet,
    incomeResult,
    expenseResult,
    transferInResult,
    transferOutResult,
    externalResult,
    adjustmentResult,
  ] = await Promise.all([
    prisma.wallet.findUnique({
      where: { id: walletId },
      select: { initialBalance: true },
    }),
    prisma.transaction.aggregate({
      where: { walletId, type: "income" },
      _sum: { amount: true },
    }),
    prisma.transaction.aggregate({
      where: { walletId, type: "expense" },
      _sum: { amount: true },
    }),
    prisma.walletTransfer.aggregate({
      where: { toWalletId: walletId },
      _sum: { amount: true },
    }),
    prisma.walletTransfer.aggregate({
      where: { fromWalletId: walletId },
      _sum: { amount: true },
    }),
    prisma.externalTransfer.aggregate({
      where: { walletId },
      _sum: { amount: true },
    }),
    prisma.balanceAdjustment.aggregate({
      where: { walletId },
      _sum: { amount: true },
    }),
  ])

  if (!wallet) return 0

  const initial      = Number(wallet.initialBalance)
  const income       = Number(incomeResult._sum.amount   || 0)
  const expense      = Number(expenseResult._sum.amount  || 0)
  const transferIn   = Number(transferInResult._sum.amount  || 0)
  const transferOut  = Number(transferOutResult._sum.amount || 0)
  const external     = Number(externalResult._sum.amount || 0)
  const adjustment   = Number(adjustmentResult._sum.amount || 0)

  return initial + income - expense + transferIn - transferOut - external + adjustment
}

/**
 * Hitung saldo banyak wallet sekaligus (lebih efisien).
 * Return Map<walletId, balance>.
 */
export async function computeWalletBalances(
  walletIds: string[]
): Promise<Map<string, number>> {
  if (walletIds.length === 0) return new Map()

  const [
    wallets,
    incomes,
    expenses,
    transfersIn,
    transfersOut,
    externals,
    adjustments,
  ] = await Promise.all([
    prisma.wallet.findMany({
      where: { id: { in: walletIds } },
      select: { id: true, initialBalance: true },
    }),
    prisma.transaction.groupBy({
      by: ["walletId"],
      where: { walletId: { in: walletIds }, type: "income" },
      _sum: { amount: true },
    }),
    prisma.transaction.groupBy({
      by: ["walletId"],
      where: { walletId: { in: walletIds }, type: "expense" },
      _sum: { amount: true },
    }),
    prisma.walletTransfer.groupBy({
      by: ["toWalletId"],
      where: { toWalletId: { in: walletIds } },
      _sum: { amount: true },
    }),
    prisma.walletTransfer.groupBy({
      by: ["fromWalletId"],
      where: { fromWalletId: { in: walletIds } },
      _sum: { amount: true },
    }),
    prisma.externalTransfer.groupBy({
      by: ["walletId"],
      where: { walletId: { in: walletIds } },
      _sum: { amount: true },
    }),
    prisma.balanceAdjustment.groupBy({
      by: ["walletId"],
      where: { walletId: { in: walletIds } },
      _sum: { amount: true },
    }),
  ])

  // Build lookup maps
  const incomeMap      = new Map(incomes.map(r     => [r.walletId!,    Number(r._sum.amount || 0)]))
  const expenseMap     = new Map(expenses.map(r    => [r.walletId!,    Number(r._sum.amount || 0)]))
  const transInMap     = new Map(transfersIn.map(r => [r.toWalletId,   Number(r._sum.amount || 0)]))
  const transOutMap    = new Map(transfersOut.map(r=> [r.fromWalletId, Number(r._sum.amount || 0)]))
  const extMap         = new Map(externals.map(r   => [r.walletId,     Number(r._sum.amount || 0)]))
  const adjMap         = new Map(adjustments.map(r => [r.walletId,     Number(r._sum.amount || 0)]))

  const result = new Map<string, number>()
  for (const w of wallets) {
    const id  = w.id
    const bal =
      Number(w.initialBalance)
      + (incomeMap.get(id)   ?? 0)
      - (expenseMap.get(id)  ?? 0)
      + (transInMap.get(id)  ?? 0)
      - (transOutMap.get(id) ?? 0)
      - (extMap.get(id)      ?? 0)
      + (adjMap.get(id)      ?? 0)
    result.set(id, bal)
  }
  return result
}
