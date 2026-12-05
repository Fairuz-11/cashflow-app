import { z } from "zod"

const WALLET_TYPES = ["cash", "bank", "e_wallet", "other"] as const
const HEX_REGEX   = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

export const createWalletSchema = z.object({
  name: z
    .string()
    .min(1, "Nama wallet tidak boleh kosong")
    .max(50, "Nama wallet maksimal 50 karakter")
    .trim(),
  type: z.enum(WALLET_TYPES, { error: "Jenis wallet tidak valid" }),
  icon:  z.string().max(30).nullable().optional(),
  color: z
    .string()
    .regex(HEX_REGEX, "Warna harus berformat hex, contoh: #10b981")
    .nullable()
    .optional(),
  initialBalance: z
    .number({ error: "Saldo awal harus berupa angka" })
    .min(0, "Saldo awal tidak boleh negatif")
    .max(999_999_999_999, "Nilai terlalu besar"),
})

export const updateWalletSchema = z.object({
  name:  z.string().min(1).max(50).trim().optional(),
  type:  z.enum(WALLET_TYPES).optional(),
  icon:  z.string().max(30).nullable().optional(),
  color: z.string().regex(HEX_REGEX).nullable().optional(),
})

export const createInternalTransferSchema = z.object({
  fromWalletId: z.string().cuid("ID wallet tidak valid"),
  toWalletId:   z.string().cuid("ID wallet tidak valid"),
  amount: z
    .number()
    .positive("Nominal harus lebih dari 0")
    .max(999_999_999_999, "Nilai terlalu besar"),
  note:         z.string().max(300).optional(),
  transferDate: z.coerce.date(),
}).refine(d => d.fromWalletId !== d.toWalletId, {
  message: "Wallet asal dan tujuan harus berbeda",
  path: ["toWalletId"],
})

/** Schema untuk update transfer — semua field opsional */
export const updateInternalTransferSchema = z.object({
  amount: z
    .number()
    .positive("Nominal harus lebih dari 0")
    .max(999_999_999_999, "Nilai terlalu besar")
    .optional(),
  note:         z.string().max(300).nullable().optional(),
  transferDate: z.coerce.date().optional(),
})

export const createExternalTransferSchema = z.object({
  walletId: z.string().cuid("ID wallet tidak valid"),
  amount: z
    .number()
    .positive("Nominal harus lebih dari 0")
    .max(999_999_999_999, "Nilai terlalu besar"),
  recipient:    z.string().min(1, "Penerima tidak boleh kosong").max(100).trim(),
  note:         z.string().max(300).optional(),
  reference:    z.string().max(100).optional(),
  transferDate: z.coerce.date(),
})

export const createAdjustmentSchema = z.object({
  walletId:       z.string().cuid("ID wallet tidak valid"),
  actualBalance:  z.number({ error: "Saldo aktual harus berupa angka" }),
  reason:         z.string().min(3, "Alasan minimal 3 karakter").max(300).trim(),
  adjustmentDate: z.coerce.date(),
})
