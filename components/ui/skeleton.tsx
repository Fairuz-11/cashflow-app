import { cn } from "@/lib/cn"

interface SkeletonProps {
  className?: string
  rounded?:   "sm" | "md" | "lg" | "full"
}

export function Skeleton({ className = "", rounded = "md" }: SkeletonProps) {
  const roundedMap = {
    sm:   "rounded-[8px]",
    md:   "rounded-[12px]",
    lg:   "rounded-[20px]",
    full: "rounded-full",
  }

  return (
    <div
      className={cn(
        "animate-pulse bg-[var(--glass-bg-strong)]",
        roundedMap[rounded],
        className
      )}
      aria-hidden="true"
    />
  )
}

/* Pre-built skeleton patterns */
export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={cn(
        "rounded-[24px] p-5 space-y-3",
        "bg-[var(--glass-bg)] border border-[var(--border-subtle)]",
        className
      )}
    >
      <Skeleton className="h-3 w-24" />
      <Skeleton className="h-7 w-36" />
      <Skeleton className="h-3 w-20" />
    </div>
  )
}

export function SkeletonList({ rows = 4 }: { rows?: number }) {
  return (
    <div className="space-y-3 p-4">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex items-center gap-3">
          <Skeleton className="h-10 w-10 shrink-0" rounded="lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-3 w-28" />
            <Skeleton className="h-2.5 w-16" />
          </div>
          <Skeleton className="h-3 w-16" />
        </div>
      ))}
    </div>
  )
}
