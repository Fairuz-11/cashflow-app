"use client"

import { ThemeProvider as NextThemesProvider } from "next-themes"
import { ReactNode } from "react"

interface ThemeProviderProps {
  children: ReactNode
}

/**
 * Wraps next-themes ThemeProvider dengan konfigurasi yang sesuai
 * untuk Liquid Glass Cashflow App.
 *
 * - defaultTheme: "dark"  → app mulai di dark mode
 * - attribute: "class"    → tambahkan class .dark / .light ke <html>
 * - enableSystem: true    → ikuti preferensi OS jika user belum pilih
 * - disableTransitionOnChange: false → theme transition halus
 */
export function ThemeProvider({ children }: ThemeProviderProps) {
  return (
    <NextThemesProvider
      defaultTheme="dark"
      attribute="class"
      enableSystem={true}
      disableTransitionOnChange={false}
      themes={["dark", "light", "system"]}
      storageKey="cashflow-theme"
    >
      {children}
    </NextThemesProvider>
  )
}
