"use client"

import { useTheme as useNextTheme } from "next-themes"
import { useEffect, useState } from "react"

/**
 * Wrapper useTheme yang aman dari hydration mismatch.
 * Mengembalikan `mounted: false` selama SSR/hydration berlangsung.
 */
export function useTheme() {
  const { theme, setTheme, resolvedTheme, systemTheme } = useNextTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  return {
    theme,
    setTheme,
    resolvedTheme: mounted ? resolvedTheme : "dark",   // default dark saat SSR
    systemTheme,
    mounted,
    isDark:  mounted ? resolvedTheme === "dark"  : true,
    isLight: mounted ? resolvedTheme === "light" : false,
  } as const
}
