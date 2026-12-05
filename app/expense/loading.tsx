export default function ExpenseLoading() {
  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-24 lg:max-w-none lg:pb-8 animate-pulse">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="h-2.5 w-16 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
          <div className="h-6 w-32 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
        </div>
        <div className="h-9 w-24 rounded-[12px]" style={{ background: "var(--glass-bg-strong)" }} />
      </div>
      <div className="h-32 rounded-[24px]" style={{ background: "var(--glass-bg)" }} />
      <div className="h-64 rounded-[24px]" style={{ background: "var(--glass-bg-subtle)" }} />
      <div className="h-96 rounded-[24px]" style={{ background: "var(--glass-bg)" }} />
    </div>
  )
}
