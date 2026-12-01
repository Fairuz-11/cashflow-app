import { z } from "zod"

export const createChallengeSchema = z.object({
  name: z
    .string()
    .min(3, "Nama tantangan minimal 3 karakter")
    .max(60, "Nama tantangan maksimal 60 karakter")
    .trim(),
  durationDays: z
    .number()
    .refine((v) => [7, 14, 30].includes(v), {
      message: "Durasi harus 7, 14, atau 30 hari",
    }),
  targetSaving: z
    .number()
    .positive("Target penghematan harus lebih dari 0")
    .max(999_999_999_999, "Nilai terlalu besar"),
  startDate: z.coerce.date(),
})

export const markDaySchema = z.object({
  challengeId: z.string().cuid("ID tidak valid"),
  date: z.coerce.date(),
  status: z.enum(["success", "fail", "skipped"]),
  note: z.string().max(300, "Catatan maksimal 300 karakter").optional(),
})
