"use client"

import { useState, FormEvent } from "react"
import { signIn } from "next-auth/react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { GlassInput } from "@/components/ui/glass-input"
import { GlassButton } from "@/components/ui/glass-button"

/* ── Icons ── */
const IconMail = (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
  </svg>
)
const IconLock = (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
  </svg>
)

export default function LoginPage() {
  const router = useRouter()
  const [email,     setEmail]     = useState("")
  const [password,  setPassword]  = useState("")
  const [error,     setError]     = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)
    try {
      const result = await signIn("credentials", { email, password, redirect: false })
      if (result?.error) { setError("Email atau password salah"); setIsLoading(false); return }
      router.push("/dashboard")
      router.refresh()
    } catch {
      setError("Terjadi kesalahan. Silakan coba lagi.")
      setIsLoading(false)
    }
  }

  return (
    /*
     * Full-screen flex. Mobile: single column centered.
     * Desktop: left panel (branding) + right panel (form).
     */
    <div className="flex min-h-dvh" style={{ background: "var(--bg-base)" }}>

      {/* ── LEFT PANEL — desktop only ── */}
      <div
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-12"
        style={{ background: "linear-gradient(135deg, #0a0a14 0%, #0d1a3a 60%, #0a1428 100%)" }}
      >
        {/* Background decorations */}
        <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 65%)" }} aria-hidden="true" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-72 w-72 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(37,99,235,0.12) 0%, transparent 70%)" }} aria-hidden="true" />
        {/* Dot grid */}
        <div className="pointer-events-none absolute right-0 top-0 h-full w-full opacity-[0.04]"
          style={{
            backgroundImage: "radial-gradient(circle, rgba(255,255,255,0.9) 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }} aria-hidden="true" />
        {/* Shimmer top */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)" }} aria-hidden="true" />

        {/* Logo */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-[12px] bg-[var(--accent)]">
            <Image src="/logocash.png" alt="Cashflow" width={22} height={22} className="object-contain" />
          </div>
          <span className="text-white font-bold text-2xl tracking-tight">Cashflow</span>
        </div>

        {/* Content */}
        <div className="relative z-10 space-y-7">
          <div>
            <h2 className="text-4xl font-bold text-white leading-tight tracking-tight">
              Kelola keuangan<br />dengan lebih cerdas
            </h2>
            <p className="text-white/50 text-base leading-relaxed mt-3">
              Catat pemasukan, pengeluaran, pantau saldo wallet, dan analisis keuangan pribadi kamu.
            </p>
          </div>
          <div className="space-y-3">
            {[
              "Rekap keuangan real-time",
              "Multiple wallet — cash, bank, e-wallet",
              "Grafik dan analitik cashflow",
            ].map(item => (
              <div key={item} className="flex items-center gap-3">
                <div
                  className="w-5 h-5 rounded-full flex items-center justify-center shrink-0"
                  style={{ background: "rgba(59,130,246,0.25)" }}
                >
                  <svg className="w-3 h-3 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <span className="text-white/60 text-sm">{item}</span>
              </div>
            ))}
          </div>

          {/* Stats pills */}
          <div className="flex gap-3 pt-1">
            {[
              { val: "100%", sub: "Gratis selamanya" },
              { val: "Simpel", sub: "Mudah digunakan" },
            ].map(s => (
              <div key={s.val} className="rounded-[16px] px-4 py-3 flex-1"
                style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.08)", backdropFilter: "blur(8px)" }}>
                <p className="text-white font-bold text-xl">{s.val}</p>
                <p className="text-white/40 text-xs mt-0.5">{s.sub}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-white/25 text-xs">
          © {new Date().getFullYear()} Cashflow. Aplikasi pencatat keuangan sederhana.
        </p>
      </div>

      {/* ── RIGHT PANEL — form ── */}
      <div
        className="flex w-full items-center justify-center px-5 py-8 lg:w-1/2"
        style={{ background: "var(--bg-base)" }}
      >
        <div className="w-full max-w-sm">

          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-2 justify-center mb-8">
            <div className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-[var(--accent)]">
              <Image src="/logocash.png" alt="Cashflow" width={18} height={18} className="object-contain" />
            </div>
            <span className="font-bold text-xl tracking-tight text-[var(--text-primary)]">Cashflow</span>
          </div>

          {/* Form card */}
          <div
            className="rounded-[24px] p-6 sm:p-8 glass-card glass-shimmer"
          >
            <div className="mb-7">
              <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight">
                Selamat datang kembali
              </h1>
              <p className="text-[var(--text-tertiary)] mt-1 text-sm">
                Masuk ke akun Anda untuk melanjutkan
              </p>
            </div>

            {/* Error */}
            {error && (
              <div
                className="mb-5 flex items-start gap-2.5 rounded-[12px] p-3.5"
                style={{
                  background: "var(--negative-subtle)",
                  border: "1px solid color-mix(in srgb, var(--negative) 25%, transparent)",
                }}
              >
                <svg className="w-4 h-4 text-[var(--negative)] mt-0.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-sm text-[var(--negative)]">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <GlassInput
                label="Email"
                id="email"
                type="email"
                placeholder="nama@example.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                required
                disabled={isLoading}
                leftIcon={IconMail}
                autoComplete="email"
              />
              <GlassInput
                label="Password"
                id="password"
                type="password"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                disabled={isLoading}
                leftIcon={IconLock}
                autoComplete="current-password"
              />

              <GlassButton
                type="submit"
                variant="primary"
                size="lg"
                fullWidth
                loading={isLoading}
                className="mt-1"
              >
                {isLoading ? "Memproses..." : "Masuk →"}
              </GlassButton>
            </form>

            <p className="text-center text-xs text-[var(--text-tertiary)] mt-6">
              Aman & terlindungi. Data Anda tidak pernah dibagikan.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
