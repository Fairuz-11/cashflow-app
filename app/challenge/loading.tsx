export default function ChallengeLoading() {
  return (
    <div className="mx-auto max-w-2xl space-y-5 pb-24 lg:pb-8 animate-pulse">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5">
          <div className="h-2.5 w-20 rounded bg-slate-200" />
          <div className="h-6 w-44 rounded bg-slate-200" />
        </div>
      </div>
      <div className="h-64 rounded-2xl bg-slate-200" />
      <div className="h-48 rounded-2xl bg-slate-100" />
    </div>
  )
}
