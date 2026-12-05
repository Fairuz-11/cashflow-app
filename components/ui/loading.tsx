export function Loading() {
  return (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="flex flex-col items-center gap-3">
        <div
          className="w-12 h-12 rounded-full border-4 border-t-transparent animate-spin"
          style={{ borderColor: "var(--border) var(--border) var(--border) var(--accent)" }}
        />
        <p className="text-sm text-[var(--text-tertiary)]">Memuat...</p>
      </div>
    </div>
  )
}

/** Used inside buttons — white spinner on colored background */
export function LoadingButton() {
  return (
    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin shrink-0" />
  )
}
