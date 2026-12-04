"use client"

import { usePathname } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { cn } from "@/lib/cn"

interface AppNavProps {
  userName?: string | null
  onLogout:  () => void
}

/* ── Nav items ─────────────────────────────────────────────────── */
const NAV_ITEMS = [
  {
    name: "Rekap",
    path: "/dashboard",
    icon: (strokeWidth = 1.8) => (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={strokeWidth}>
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
      </svg>
    ),
  },
  {
    name: "Dompet",
    path: "/wallet",
    icon: (strokeWidth = 1.8) => (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={strokeWidth}>
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
      </svg>
    ),
  },
  {
    name: "Masuk",
    path: "/income",
    icon: (strokeWidth = 1.8) => (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={strokeWidth}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 10l7-7m0 0l7 7m-7-7v18" />
      </svg>
    ),
  },
  {
    name: "Keluar",
    path: "/expense",
    icon: (strokeWidth = 1.8) => (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={strokeWidth}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 14l-7 7m0 0l-7-7m7 7V3" />
      </svg>
    ),
  },
  {
    name: "Challenge",
    path: "/challenge",
    icon: (strokeWidth = 1.8) => (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={strokeWidth}>
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
      </svg>
    ),
  },
  {
    name: "Settings",
    path: "/settings",
    icon: (strokeWidth = 1.8) => (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={strokeWidth}>
        <path strokeLinecap="round" strokeLinejoin="round"
          d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
  },
] as const

export function AppNav({ userName, onLogout }: AppNavProps) {
  const pathname = usePathname()

  return (
    <>
      {/* ══════════════════════════════════════════════
          DESKTOP SIDEBAR  (lg+)
          ══════════════════════════════════════════════ */}
      <aside
        className={cn(
          "hidden lg:flex",
          "fixed left-0 top-0 bottom-0 z-50",
          "w-64 flex-col",
          /* Glass sidebar */
          "glass-nav border-r border-[var(--border)]",
          "bg-[var(--bg-elevated)]"
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-[var(--border-subtle)]">
          <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[var(--accent)] shrink-0">
            <Image
              src="/logocash.png"
              alt="Cashflow"
              width={22}
              height={22}
              className="object-contain"
            />
          </div>
          <div>
            <p className="text-base font-bold text-[var(--text-primary)] leading-tight">Cashflow</p>
            <p className="text-[11px] text-[var(--text-tertiary)]">Finance Manager</p>
          </div>
        </div>

        {/* User info */}
        {userName && (
          <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
            <div className="flex items-center gap-3">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white shrink-0"
                style={{ background: "linear-gradient(135deg, var(--accent), var(--accent-hover))" }}
              >
                {userName.charAt(0).toUpperCase()}
              </div>
              <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{userName}</p>
            </div>
          </div>
        )}

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-0.5">
          {NAV_ITEMS.map(item => {
            const isActive = pathname === item.path
            return (
              <Link
                key={item.path}
                href={item.path}
                prefetch
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-[12px] px-3 py-2.5",
                  "text-sm font-medium transition-all duration-150",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                  isActive
                    ? "bg-[var(--accent-subtle)] text-[var(--accent)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--glass-bg-strong)] hover:text-[var(--text-primary)]"
                )}
              >
                <span className={isActive ? "text-[var(--accent)]" : "text-[var(--text-tertiary)]"}>
                  {item.icon(isActive ? 2.2 : 1.8)}
                </span>
                {item.name}
                {isActive && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                )}
              </Link>
            )
          })}
        </nav>

        {/* Footer — theme toggle + logout */}
        <div className="px-3 py-3 border-t border-[var(--border-subtle)] space-y-1">
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-xs text-[var(--text-tertiary)] font-medium">Tampilan</span>
            <ThemeToggle size="sm" />
          </div>
          <button
            onClick={onLogout}
            className={cn(
              "flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5",
              "text-sm font-medium text-[var(--text-secondary)]",
              "hover:bg-[var(--negative-subtle)] hover:text-[var(--negative)]",
              "transition-all duration-150 press-effect"
            )}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Keluar
          </button>
        </div>
      </aside>

      {/* Sidebar spacer untuk desktop layout */}
      <div className="hidden lg:block w-64 shrink-0" aria-hidden="true" />

      {/* ══════════════════════════════════════════════
          MOBILE TOP BAR  (< lg)
          ══════════════════════════════════════════════ */}
      <header
        className={cn(
          "lg:hidden",
          "fixed top-0 left-0 right-0 z-50",
          "h-16 px-4",
          "flex items-center justify-between",
          "glass-nav border-b border-[var(--border)]",
          "safe-area-top"
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--accent)]">
            <Image
              src="/logocash.png"
              alt="Cashflow"
              width={18}
              height={18}
              className="object-contain"
            />
          </div>
          <span className="text-base font-bold text-[var(--text-primary)] tracking-tight">
            Cashflow
          </span>
        </div>

        {/* Right: theme toggle + user avatar */}
        <div className="flex items-center gap-2">
          <ThemeToggle size="sm" />
          {userName && (
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
              style={{ background: "linear-gradient(135deg, var(--accent), var(--accent-hover))" }}
            >
              {userName.charAt(0).toUpperCase()}
            </div>
          )}
        </div>
      </header>

      {/* ══════════════════════════════════════════════
          MOBILE FLOATING BOTTOM NAV  (< lg)
          ══════════════════════════════════════════════ */}
      <nav
        aria-label="Navigasi utama"
        className={cn(
          "lg:hidden",
          "fixed bottom-4 left-4 right-4 z-50",
          "flex items-center",
          "glass-nav rounded-[24px]",
          "px-2 py-2",
          "safe-area-bottom"
        )}
        style={{
          /* Extra glow for the floating nav */
          boxShadow: "0 20px 60px rgba(0,0,0,0.5), 0 1px 0 rgba(255,255,255,0.08) inset",
        }}
      >
        {NAV_ITEMS.map(item => {
          const isActive = pathname === item.path
          return (
            <Link
              key={item.path}
              href={item.path}
              prefetch
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex-1 flex flex-col items-center justify-center gap-0.5",
                "py-2 px-1 rounded-[18px]",
                "transition-all duration-200 press-effect",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                isActive
                  ? "bg-[var(--accent)] text-white"
                  : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
              )}
            >
              {/* Icon with active indicator */}
              <span className={cn(
                "transition-transform duration-200",
                isActive && "scale-110"
              )}>
                {item.icon(isActive ? 2 : 1.6)}
              </span>
              <span className={cn(
                "text-[9px] font-semibold leading-none tracking-wide",
                isActive ? "text-white" : "text-[var(--text-tertiary)]"
              )}>
                {item.name}
              </span>
            </Link>
          )
        })}
      </nav>
    </>
  )
}
