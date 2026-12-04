"use client"

import { useEffect, useState } from "react"
import { signOut } from "next-auth/react"
import { useRouter } from "next/navigation"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { PageHeader } from "@/components/ui/page-header"
import { ThemeSegment } from "@/components/ui/theme-toggle"
import { GlassButton } from "@/components/ui/glass-button"
import { Divider } from "@/components/ui/divider"

export default function SettingsPage() {
  const router = useRouter()
  const [userName, setUserName] = useState<string | null>(null)
  const [email,    setEmail]    = useState<string | null>(null)
  const [logoutConfirm, setLogoutConfirm] = useState(false)
  const [loggingOut,    setLoggingOut]    = useState(false)

  useEffect(() => {
    async function load() {
      try {
        const r = await fetch("/api/user")
        if (r.ok) {
          const u = await r.json()
          setUserName(u.name)
          setEmail(u.email)
        }
      } catch {}
    }
    void load()
  }, [])

  const handleLogout = async () => {
    setLoggingOut(true)
    await signOut({ redirect: false })
    router.push("/login")
    router.refresh()
  }

  return (
    <DashboardLayout userName={userName}>
      <div className="mx-auto max-w-xl space-y-6 pb-2 stagger-children animate-slide-up">

        <PageHeader eyebrow="Pengaturan" title="Settings" />

        {/* Profile */}
        <div className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
          <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Profil</p>
          </div>

          <div className="px-5 py-5 flex items-center gap-4">
            {/* Avatar */}
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-xl font-bold text-white"
              style={{ background: "linear-gradient(135deg, var(--accent), var(--accent-hover))" }}
            >
              {userName?.charAt(0).toUpperCase() ?? "?"}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-base font-semibold text-[var(--text-primary)] truncate">
                {userName ?? "—"}
              </p>
              <p className="text-sm text-[var(--text-tertiary)] truncate">{email ?? "—"}</p>
            </div>
          </div>
        </div>

        {/* Appearance */}
        <div className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
          <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Tampilan</p>
          </div>
          <div className="px-5 py-5">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Mode Tampilan</p>
                <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                  Pilih antara tampilan gelap, terang, atau ikuti pengaturan sistem
                </p>
              </div>
            </div>
            <div className="mt-4">
              <ThemeSegment />
            </div>
          </div>
        </div>

        {/* App info */}
        <div className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
          <div className="border-b border-[var(--border-subtle)] px-5 py-3.5">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--text-tertiary)]">Aplikasi</p>
          </div>
          <div className="divide-y divide-[var(--border-subtle)]">
            {[
              { label: "Versi",       value: "1.0.0"       },
              { label: "Platform",    value: "Web App"     },
              { label: "Data",        value: "Neon PostgreSQL" },
            ].map(item => (
              <div key={item.label} className="flex items-center justify-between px-5 py-3.5">
                <p className="text-sm text-[var(--text-secondary)]">{item.label}</p>
                <p className="text-sm font-medium text-[var(--text-primary)]">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Logout */}
        <div className="glass-card overflow-hidden rounded-[24px]">
          <div className="px-5 py-5">
            {!logoutConfirm ? (
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold text-[var(--text-primary)]">Keluar</p>
                  <p className="text-xs text-[var(--text-tertiary)] mt-0.5">
                    Sesi akan berakhir dan kamu perlu login kembali
                  </p>
                </div>
                <GlassButton variant="danger" size="sm" onClick={() => setLogoutConfirm(true)}>
                  Keluar
                </GlassButton>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm font-semibold text-[var(--text-primary)]">Yakin ingin keluar?</p>
                <div className="flex gap-2.5">
                  <GlassButton variant="glass" size="sm" fullWidth onClick={() => setLogoutConfirm(false)}>
                    Batal
                  </GlassButton>
                  <GlassButton variant="danger" size="sm" fullWidth onClick={handleLogout} loading={loggingOut}>
                    Ya, Keluar
                  </GlassButton>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <p className="text-center text-xs text-[var(--text-tertiary)] pb-4">
          © {new Date().getFullYear()} Cashflow · Data kamu aman dan tidak pernah dibagikan
        </p>
      </div>
    </DashboardLayout>
  )
}
