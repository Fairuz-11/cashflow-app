"use client"

import { GlassButton } from "@/components/ui/glass-button"

export function ChallengeEmpty({ onStart }: { onStart: () => void }) {
  return (
    <div className="glass-card glass-shimmer overflow-hidden rounded-[24px]">
      {/* Dark header */}
      <div className="relative overflow-hidden px-5 py-8 sm:px-6"
        style={{ background: "linear-gradient(135deg, #0a0a14 0%, #0d1a3a 100%)" }}>
        <div className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(59,130,246,0.18) 0%, transparent 70%)" }} aria-hidden="true" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px"
          style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)" }} aria-hidden="true" />

        <div className="relative text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[18px]"
            style={{ background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.1)" }}>
            <svg className="h-7 w-7 text-blue-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8}
                d="M9 12l2 2 4-4M7.835 4.697a3.42 3.42 0 001.946-.806 3.42 3.42 0 014.438 0 3.42 3.42 0 001.946.806 3.42 3.42 0 013.138 3.138 3.42 3.42 0 00.806 1.946 3.42 3.42 0 010 4.438 3.42 3.42 0 00-.806 1.946 3.42 3.42 0 01-3.138 3.138 3.42 3.42 0 00-1.946.806 3.42 3.42 0 01-4.438 0 3.42 3.42 0 00-1.946-.806 3.42 3.42 0 01-3.138-3.138 3.42 3.42 0 00-.806-1.946 3.42 3.42 0 010-4.438 3.42 3.42 0 00.806-1.946 3.42 3.42 0 013.138-3.138z" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-white">No-Spend Challenge</h2>
          <p className="mt-1.5 text-xs text-white/40 max-w-xs mx-auto leading-relaxed">
            Tantang dirimu untuk tidak melakukan pengeluaran tidak penting dan lihat berapa banyak yang bisa kamu hemat.
          </p>
        </div>
      </div>

      {/* Benefits */}
      <div className="px-5 py-5 sm:px-6">
        <div className="space-y-3 mb-5">
          {[
            { icon: "🎯", text: "Pilih durasi 7, 14, atau 30 hari" },
            { icon: "📅", text: "Tandai status setiap hari — berhasil, gagal, atau lewati" },
            { icon: "🔥", text: "Pantau streak dan estimasi penghematan kamu" },
          ].map(item => (
            <div key={item.text} className="flex items-start gap-3">
              <span className="text-base leading-none mt-0.5">{item.icon}</span>
              <p className="text-sm text-[var(--text-secondary)]">{item.text}</p>
            </div>
          ))}
        </div>
        <GlassButton variant="primary" size="lg" fullWidth onClick={onStart}>
          Mulai Tantangan Sekarang
        </GlassButton>
      </div>
    </div>
  )
}
