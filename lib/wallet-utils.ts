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
 *         + SUM(adjustments)
 *
 * Hanya transaksi dengan walletId yang dihitung.
 * Transaksi lama tanpa walletId tidak mempengaruhi saldo wallet manapun.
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
    prisma.wallet.findUnique({ where: { id: walletId }, select: { initialBalance: true } }),
    prisma.transaction.aggregate({ where: { walletId, type: "income" },  _sum: { amount: true } }),
    prisma.transaction.aggregate({ where: { walletId, type: "expense" }, _sum: { amount: true } }),
    prisma.walletTransfer.aggregate({ where: { toWalletId:   walletId }, _sum: { amount: true } }),
    prisma.walletTransfer.aggregate({ where: { fromWalletId: walletId }, _sum: { amount: true } }),
    prisma.externalTransfer.aggregate({ where: { walletId }, _sum: { amount: true } }),
    prisma.balanceAdjustment.aggregate({ where: { walletId }, _sum: { amount: true } }),
  ])

  if (!wallet) return 0

  return (
    Number(wallet.initialBalance)             +
    Number(incomeResult._sum.amount    || 0)  -
    Number(expenseResult._sum.amount   || 0)  +
    Number(transferInResult._sum.amount  || 0) -
    Number(transferOutResult._sum.amount || 0) -
    Number(externalResult._sum.amount  || 0)  +
    Number(adjustmentResult._sum.amount || 0)
  )
}

/**
 * Hitung saldo banyak wallet sekaligus (batch — lebih efisien dari N kali computeWalletBalance).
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
      where:  { id: { in: walletIds } },
      select: { id: true, initialBalance: true },
    }),
    prisma.transaction.groupBy({ by: ["walletId"], where: { walletId: { in: walletIds }, type: "income" },  _sum: { amount: true } }),
    prisma.transaction.groupBy({ by: ["walletId"], where: { walletId: { in: walletIds }, type: "expense" }, _sum: { amount: true } }),
    prisma.walletTransfer.groupBy({ by: ["toWalletId"],   where: { toWalletId:   { in: walletIds } }, _sum: { amount: true } }),
    prisma.walletTransfer.groupBy({ by: ["fromWalletId"], where: { fromWalletId: { in: walletIds } }, _sum: { amount: true } }),
    prisma.externalTransfer.groupBy({ by: ["walletId"],   where: { walletId:     { in: walletIds } }, _sum: { amount: true } }),
    prisma.balanceAdjustment.groupBy({ by: ["walletId"],  where: { walletId:     { in: walletIds } }, _sum: { amount: true } }),
  ])

  const incomeMap   = new Map(incomes.map(r       => [r.walletId!,    Number(r._sum.amount || 0)]))
  const expenseMap  = new Map(expenses.map(r      => [r.walletId!,    Number(r._sum.amount || 0)]))
  const transInMap  = new Map(transfersIn.map(r   => [r.toWalletId,   Number(r._sum.amount || 0)]))
  const transOutMap = new Map(transfersOut.map(r  => [r.fromWalletId, Number(r._sum.amount || 0)]))
  const extMap      = new Map(externals.map(r     => [r.walletId,     Number(r._sum.amount || 0)]))
  const adjMap      = new Map(adjustments.map(r   => [r.walletId,     Number(r._sum.amount || 0)]))

  const result = new Map<string, number>()
  for (const w of wallets) {
    result.set(w.id,
      Number(w.initialBalance)        +
      (incomeMap.get(w.id)   ?? 0)    -
      (expenseMap.get(w.id)  ?? 0)    +
      (transInMap.get(w.id)  ?? 0)    -
      (transOutMap.get(w.id) ?? 0)    -
      (extMap.get(w.id)      ?? 0)    +
      (adjMap.get(w.id)      ?? 0)
    )
  }
  return result
}

/**
 * Hitung total saldo semua wallet aktif milik satu user.
 * Transfer internal tidak dihitung ganda karena dari wallet A
 * saldo turun sebesar transfer, dan ke wallet B saldo naik — net zero.
 */
export async function computeTotalBalance(userId: string): Promise<number> {
  const wallets = await prisma.wallet.findMany({
    where: { userId, status: "active" },
    select: { id: true },
  })
  if (!wallets.length) return 0

  const ids      = wallets.map(w => w.id)
  const balances = await computeWalletBalances(ids)
  let total = 0
  for (const bal of balances.values()) total += bal
  return total
}

/**
 * Ringkasan per wallet untuk dashboard.
 */
export async function getWalletSummary(userId: string) {
  const wallets = await prisma.wallet.findMany({
    where:   { userId, status: "active" },
    orderBy: { createdAt: "asc" },
  })
  if (!wallets.length) return { total: 0, wallets: [] }

  const ids      = wallets.map(w => w.id)
  const balances = await computeWalletBalances(ids)

  let total = 0
  const result = wallets.map(w => {
    const bal = balances.get(w.id) ?? 0
    total += bal
    return {
      id:             w.id,
      name:           w.name,
      type:           w.type,
      icon:           w.icon,
      color:          w.color,
      status:         w.status,
      initialBalance: Number(w.initialBalance),
      balance:        bal,
    }
  })

  return { total, wallets: result }
}
