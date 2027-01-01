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
] as const

export function AppNav({ userName, onLogout }: AppNavProps) {
  const pathname = usePathname()

  return (
    <>
      {/* ══════════════════════════════════════════════
          DESKTOP SIDEBAR  (lg+)
          ══════════════════════════════════════════════ */}
      <aside
        aria-label="Navigasi samping"
        className={cn(
          "hidden lg:flex",
          "fixed left-0 top-0 bottom-0 z-50",
          "w-64 flex-col",
          "glass-nav",
        )}
        style={{
          borderRight: "1px solid rgba(255,255,255,0.10)",
          /* Inner gradient dari kiri: sedikit lebih terang di kiri, lebih gelap di kanan,
             memberi kesan kaca dengan ketebalan yang bervariasi */
          backgroundImage: "linear-gradient(90deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)",
          boxShadow: "inset -1px 0 0 rgba(255,255,255,0.06), 8px 0 48px rgba(0,0,0,0.4)",
        }}
      >
        {/* Logo — shimmer tepi bawah via border gradient */}
        <div
          className="flex items-center gap-3 px-5 py-5 relative"
          style={{
            borderBottom: "1px solid transparent",
            backgroundImage:
              "linear-gradient(var(--glass-bg-strong), var(--glass-bg-strong)), " +
              "linear-gradient(90deg, transparent 0%, var(--border-subtle) 20%, var(--border) 50%, var(--border-subtle) 80%, transparent 100%)",
            backgroundOrigin: "border-box",
            backgroundClip: "padding-box, border-box",
          }}
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[var(--accent)] shrink-0"
            style={{ boxShadow: "0 2px 8px rgba(59,130,246,0.35)" }}
          >
            <Image
              src="/logocash.png"
              alt="Cashflow"
              width={22}
              height={22}
              className="object-contain"
            />
          </div>
          <div>
            <p className="text-base font-bold text-[var(--text-primary)] leading-tight tracking-tight">
              Cashflow
            </p>
            <p className="text-[11px] text-[var(--text-tertiary)] tracking-wide">Finance Manager</p>
          </div>
        </div>

        {/* User info — klik avatar → Settings */}
        {userName && (
          <Link
            href="/settings"
            prefetch
            aria-label="Pengaturan akun"
            className={cn(
              "mx-3 mt-3 mb-1 flex items-center gap-3 rounded-[12px] px-3 py-2.5",
              "border border-[var(--border-subtle)]",
              "transition-all duration-200",
              "hover:bg-[var(--glass-bg-strong)] hover:border-[var(--border)]",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
            )}
            style={{ background: "var(--glass-bg-subtle)" }}
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold text-white shrink-0"
              style={{
                background: "linear-gradient(135deg, var(--accent), var(--accent-hover))",
                boxShadow: "0 0 0 2px var(--glass-bg-strong), 0 0 0 3px rgba(59,130,246,0.25)",
              }}
            >
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[var(--text-primary)] truncate leading-tight">
                {userName}
              </p>
              <p className="text-[10px] text-[var(--text-tertiary)] leading-tight mt-0.5">
                Lihat pengaturan
              </p>
            </div>
            {/* Chevron right */}
            <svg
              className="ml-auto h-3.5 w-3.5 text-[var(--text-disabled)] shrink-0"
              fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        )}

        {/* Divider setelah user row */}
        <div className="mx-5 mt-2 mb-1 h-px" style={{ background: "var(--border-subtle)" }} aria-hidden="true" />

        {/* Nav links */}
        <nav className="flex-1 overflow-y-auto px-3 py-1 space-y-0.5">
          {NAV_ITEMS.map(item => {
            const isActive = pathname === item.path
            return (
              <Link
                key={item.path}
                href={item.path}
                prefetch
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "relative flex items-center gap-3 rounded-[12px] px-3 py-2.5",
                  "text-sm font-medium",
                  "transition-all duration-200",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                  isActive
                    ? "text-[var(--accent)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                )}
                style={isActive ? {
                  background: "linear-gradient(135deg, rgba(59,130,246,0.22) 0%, rgba(59,130,246,0.12) 100%)",
                  border: "1px solid rgba(59,130,246,0.30)",
                  boxShadow: "0 2px 12px rgba(59,130,246,0.18), 0 1px 0 rgba(255,255,255,0.08) inset",
                } : undefined}
              >
                {/* Left accent bar untuk active state */}
                {isActive && (
                  <span
                    className="absolute left-0 inset-y-2 w-[3px] rounded-full"
                    style={{ background: "var(--accent)" }}
                    aria-hidden="true"
                  />
                )}

                {/* Hover background (non-active) */}
                {!isActive && (
                  <span
                    className="absolute inset-0 rounded-[12px] opacity-0 hover:opacity-100 transition-opacity duration-200"
                    style={{ background: "var(--glass-bg-strong)" }}
                    aria-hidden="true"
                  />
                )}

                <span className={cn(
                  "relative z-10 transition-transform duration-200",
                  isActive ? "text-[var(--accent)]" : "text-[var(--text-tertiary)]",
                  isActive && "scale-105",
                )}>
                  {item.icon(isActive ? 2.1 : 1.75)}
                </span>
                <span className="relative z-10">{item.name}</span>
              </Link>
            )
          })}
        </nav>

        {/* Footer — theme toggle + logout */}
        <div
          className="px-3 py-3 space-y-0.5"
          style={{ borderTop: "1px solid var(--border-subtle)" }}
        >
          <div className="flex items-center justify-between px-3 py-2">
            <span className="text-xs text-[var(--text-tertiary)] font-medium tracking-wide">Tampilan</span>
            <ThemeToggle size="sm" />
          </div>
          <button
            onClick={onLogout}
            className={cn(
              "flex w-full items-center gap-3 rounded-[12px] px-3 py-2.5",
              "text-sm font-medium text-[var(--text-secondary)]",
              "hover:bg-[var(--negative-subtle)] hover:text-[var(--negative)]",
              "transition-all duration-200 press-effect",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--negative)]",
            )}
          >
            <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={1.75}>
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
          "glass-nav",
          "safe-area-top"
        )}
        style={{
          /* Gradient border bawah — konsisten dengan logo section desktop */
          borderBottom: "1px solid transparent",
          backgroundImage:
            "linear-gradient(var(--glass-bg-strong), var(--glass-bg-strong)), " +
            "linear-gradient(90deg, transparent 0%, var(--border-subtle) 15%, var(--border) 50%, var(--border-subtle) 85%, transparent 100%)",
          backgroundOrigin: "border-box",
          backgroundClip: "padding-box, border-box",
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 items-center justify-center rounded-[10px] bg-[var(--accent)] shrink-0"
            style={{ boxShadow: "0 2px 8px rgba(59,130,246,0.35)" }}
          >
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
            <Link
              href="/settings"
              prefetch
              aria-label="Pengaturan akun"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full",
                "text-xs font-bold text-white",
                "press-effect",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] focus-visible:ring-offset-1",
              )}
              style={{
                background: "linear-gradient(135deg, var(--accent), var(--accent-hover))",
                boxShadow: "0 0 0 2px var(--glass-bg-strong), 0 0 0 3px rgba(59,130,246,0.22)",
              }}
            >
              {userName.charAt(0).toUpperCase()}
            </Link>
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
          "px-1.5 py-1.5",
          "safe-area-bottom"
        )}
        style={{
          boxShadow: "0 8px 32px rgba(0,0,0,0.28), 0 1px 0 rgba(255,255,255,0.08) inset",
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
                "py-2.5 px-1.5 rounded-[18px]",
                "transition-all duration-200 press-effect",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]",
                isActive
                  ? "text-[var(--accent)]"
                  : "text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]"
              )}
              style={isActive ? {
                background: "var(--accent-subtle)",
                border: "1px solid rgba(59,130,246,0.20)",
              } : undefined}
            >
              <span className={cn(
                "transition-transform duration-200",
                isActive && "scale-110"
              )}>
                {item.icon(isActive ? 2 : 1.6)}
              </span>
              <span className={cn(
                "text-[10px] leading-none tracking-wide",
                isActive ? "font-semibold text-[var(--accent)]" : "font-medium text-[var(--text-tertiary)]"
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
