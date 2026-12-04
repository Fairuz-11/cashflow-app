"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function RegisterPage() {
  const router = useRouter()
  useEffect(() => { router.replace("/login") }, [router])

  return (
    <div
      className="flex min-h-dvh items-center justify-center"
      style={{ background: "var(--bg-base)" }}
    >
      <div className="text-center space-y-3">
        <div
          className="w-12 h-12 rounded-full border-4 border-t-transparent animate-spin mx-auto"
          style={{ borderColor: "var(--border) var(--border) var(--border) var(--accent)" }}
        />
        <p className="text-sm text-[var(--text-tertiary)]">Mengalihkan ke halaman login...</p>
      </div>
    </div>
  )
}
