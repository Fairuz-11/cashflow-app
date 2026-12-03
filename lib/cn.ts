/**
 * Lightweight class name merger — tanpa library eksternal.
 * Menggabungkan string class dan membuang falsy values.
 */
export function cn(...classes: (string | undefined | null | false | 0)[]) {
  return classes.filter(Boolean).join(" ").trim()
}
