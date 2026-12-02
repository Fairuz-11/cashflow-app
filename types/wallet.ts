// Wallet types — konsisten dengan schema Prisma
// Semua field amount menggunakan number (sudah di-cast dari Decimal)

export type WalletType   = "cash" | "bank" | "e_wallet" | "other"
export type WalletStatus = "active" | "archived"

export interface WalletData {
  id:             string
  userId:         string
  name:           string
  type:           WalletType
  icon:           string | null
  color:          string | null
  initialBalance: number
  status:         WalletStatus
  createdAt:      Date
  updatedAt:      Date
}

/** WalletData lengkap dengan saldo yang sudah dihitung */
export interface WalletWithBalance extends WalletData {
  balance:          number   // saldo terkini (dihitung runtime)
  transactionCount: number   // jumlah transaksi yang terhubung
}

// ─── Transfer ────────────────────────────────────────────────────

export interface WalletTransferData {
  id:           string
  userId:       string
  fromWalletId: string
  toWalletId:   string
  amount:       number
  note:         string | null
  transferDate: Date
  createdAt:    Date
  updatedAt:    Date
  // relasi opsional untuk tampilan
  fromWallet?:  Pick<WalletData, "id" | "name" | "icon" | "color" | "type">
  toWallet?:    Pick<WalletData, "id" | "name" | "icon" | "color" | "type">
}

export interface ExternalTransferData {
  id:           string
  userId:       string
  walletId:     string
  amount:       number
  recipient:    string
  note:         string | null
  reference:    string | null
  transferDate: Date
  createdAt:    Date
  updatedAt:    Date
  wallet?:      Pick<WalletData, "id" | "name" | "icon" | "color" | "type">
}

// ─── Balance Adjustment ──────────────────────────────────────────

export interface BalanceAdjustmentData {
  id:             string
  userId:         string
  walletId:       string
  amount:         number   // bisa negatif
  balanceBefore:  number
  balanceAfter:   number
  reason:         string
  adjustmentDate: Date
  createdAt:      Date
  updatedAt:      Date
  wallet?:        Pick<WalletData, "id" | "name" | "icon" | "color" | "type">
}

// ─── Wallet Activity (gabungan semua jenis untuk history) ─────────

export type WalletActivityType =
  | "income"
  | "expense"
  | "transfer_in"
  | "transfer_out"
  | "external_transfer"
  | "adjustment"

export interface WalletActivity {
  id:          string
  type:        WalletActivityType
  amount:      number          // selalu positif
  signed:      number          // +/- sesuai dampak ke saldo
  description: string
  date:        Date
  note?:       string | null
  relatedId?:  string          // id transaksi/transfer asli
  relatedWallet?: Pick<WalletData, "id" | "name" | "icon" | "color">
}

// ─── Input types ─────────────────────────────────────────────────

export interface CreateWalletInput {
  name:           string
  type:           WalletType
  icon?:          string | null
  color?:         string | null
  initialBalance: number
}

export interface UpdateWalletInput {
  name?:  string
  type?:  WalletType
  icon?:  string | null
  color?: string | null
}

export interface CreateInternalTransferInput {
  fromWalletId: string
  toWalletId:   string
  amount:       number
  note?:        string
  transferDate: Date
}

export interface CreateExternalTransferInput {
  walletId:     string
  amount:       number
  recipient:    string
  note?:        string
  reference?:   string
  transferDate: Date
}

export interface CreateAdjustmentInput {
  walletId:       string
  actualBalance:  number   // saldo sebenarnya yang diinput user
  reason:         string
  adjustmentDate: Date
}
