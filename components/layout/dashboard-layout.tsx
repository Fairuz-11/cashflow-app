"use client"

import { ReactNode } from "react"
import { AppNav } from "@/components/ui/app-nav"
import { signOut } from "next-auth/react"
import { useRouter } from "next/navigation"

interface DashboardLayoutProps {
  children:  ReactNode
  userName?: string | null
}

export function DashboardLayout({ children, userName }: DashboardLayoutProps) {
  const router = useRouter()

  const handleLogout = async () => {
    await signOut({ redirect: false })
    router.push("/login")
    router.refresh()
  }

  return (
    <div className="flex min-h-dvh bg-[var(--bg-base)]">
      {/* Desktop sidebar */}
      <AppNav userName={userName} onLogout={handleLogout} />

      {/*
        Mobile:  pt-16 (top bar 64px) + pb-24 (bottom nav 80px + safe area)
        Desktop: pl-64 (sidebar width) + p-8
      */}
      <main
        className={[
          "min-w-0 flex-1",
          /* mobile */
          "px-4 pt-20 pb-28",
          /* sm */
          "sm:px-5 sm:pt-20 sm:pb-28",
          /* desktop */
          "lg:px-8 lg:pt-8 lg:pb-10",
        ].join(" ")}
      >
        <div className="mx-auto w-full max-w-screen-xl">
          {children}
        </div>
      </main>
    </div>
  )
}
