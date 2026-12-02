export default function WalletLoading() {
  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-24 lg:pb-8 animate-pulse">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="h-2.5 w-16 rounded bg-slate-200" />
          <div className="h-6 w-32 rounded bg-slate-200" />
        </div>
        <div className="h-9 w-24 rounded-xl bg-slate-200" />
      </div>
      <div className="h-32 rounded-2xl bg-slate-200" />
      {[1, 2, 3].map(i => (
        <div key={i} className="h-20 rounded-2xl bg-slate-100" />
      ))}
    </div>
  )
}
