import { ReactNode } from "react"

/**
 * Legacy Card — backward compat.
 * New code should use GlassCard from glass-card.tsx.
 */
export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`glass-card rounded-[20px] ${className}`}>
      {children}
    </div>
  )
}

export function CardHeader({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`px-5 py-4 border-b border-[var(--border-subtle)] ${className}`}>
      {children}
    </div>
  )
}

export function CardTitle({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <h3 className={`text-sm font-semibold text-[var(--text-primary)] ${className}`}>
      {children}
    </h3>
  )
}

export function CardContent({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`px-5 py-4 ${className}`}>
      {children}
    </div>
  )
}
