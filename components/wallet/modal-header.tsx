import { ReactNode } from "react"

interface ModalHeaderProps {
  eyebrow: string
  title:   string
  subtitle?: string
  onClose: () => void
}

export function DarkModalHeader({ eyebrow, title, subtitle, onClose }: ModalHeaderProps) {
  return (
    <div
      className="relative overflow-hidden px-5 pt-5 pb-5"
      style={{ background: "linear-gradient(135deg, #0a0a14 0%, #0d1a3a 100%)" }}
    >
      {/* Glow */}
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-32 w-32 rounded-full"
        style={{ background: "radial-gradient(circle, rgba(59,130,246,0.2) 0%, transparent 70%)" }}
        aria-hidden="true"
      />
      {/* Shimmer */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-px"
        style={{ background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)" }}
        aria-hidden="true"
      />
      {/* Handle bar — mobile only */}
      <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/20 sm:hidden" />

      <div className="relative flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-blue-300/70">
            {eyebrow}
          </p>
          <h2 className="mt-0.5 text-lg font-bold text-white">{title}</h2>
          {subtitle && <p className="mt-0.5 text-xs text-white/40">{subtitle}</p>}
        </div>
        <button
          onClick={onClose}
          className="rounded-[8px] p-1.5 text-white/40 hover:text-white/70 hover:bg-white/10 transition-colors"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  )
}
