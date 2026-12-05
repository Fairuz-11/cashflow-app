import { requireAuth } from "@/lib/session"
import { DashboardLayout } from "@/components/layout/dashboard-layout"
import { getSummary, getRecentTransactions, getBalanceTimeline } from "@/lib/actions/transaction"
import { HeroCard } from "@/components/dashboard/hero-card"
import { CashflowTrendChart } from "@/components/dashboard/cashflow-trend-chart"
import { CashflowLineChart } from "@/components/dashboard/cashflow-line-chart"
import { SpendingCategoryChart } from "@/components/dashboard/spending-category-chart"
import { AIInsights } from "@/components/dashboard/ai-insights"
import { UpcomingTransactions } from "@/components/dashboard/upcoming-transactions"
import { StatsCards } from "@/components/dashboard/stats-cards"
import { WalletSummaryCard } from "@/components/dashboard/wallet-summary-card"
import { Suspense } from "react"

export const revalidate = 30

/* ── Async streaming sections ──────────────────────────────────── */
async function ChartsSection() {
  const [balanceData, summary] = await Promise.all([
    getBalanceTimeline(),
    getSummary(),
  ])
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      <CashflowLineChart balanceData={balanceData} />
      <SpendingCategoryChart
        totalIncome={summary.totalIncome}
        totalExpense={summary.totalExpense}
      />
    </div>
  )
}

async function RecentSection() {
  const txs = await getRecentTransactions(20)
  return <UpcomingTransactions transactions={txs} />
}

/* ── Skeletons ─────────────────────────────────────────────────── */
function ChartsSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
      {[1, 2].map(i => (
        <div key={i} className="h-72 rounded-[24px] animate-pulse"
          style={{ background: "var(--glass-bg)" }} />
      ))}
    </div>
  )
}

function RecentSkeleton() {
  return (
    <div className="rounded-[24px] animate-pulse overflow-hidden"
      style={{ background: "var(--glass-bg)", border: "1px solid var(--border-subtle)" }}>
      <div className="h-14 border-b" style={{ borderColor: "var(--border-subtle)" }} />
      {[1, 2, 3, 4].map(i => (
        <div key={i} className="flex items-center gap-3 px-5 py-4">
          <div className="h-9 w-9 rounded-[12px]" style={{ background: "var(--glass-bg-strong)" }} />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-28 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
            <div className="h-2.5 w-16 rounded-full" style={{ background: "var(--glass-bg-subtle)" }} />
          </div>
          <div className="h-3 w-16 rounded-full" style={{ background: "var(--glass-bg-strong)" }} />
        </div>
      ))}
    </div>
  )
}

/* ── Greeting ──────────────────────────────────────────────────── */
function getGreeting() {
  const h = new Date().getHours()
  if (h < 11) return "Selamat pagi"
  if (h < 15) return "Selamat siang"
  if (h < 18) return "Selamat sore"
  return "Selamat malam"
}

/* ── Page ──────────────────────────────────────────────────────── */
export default async function DashboardPage() {
  const user    = await requireAuth()
  const summary = await getSummary()

  return (
    <DashboardLayout userName={user.name}>
      <div className="space-y-5 pb-2 stagger-children animate-slide-up">

        {/* Header */}
        <header>
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
            Keuangan Pribadi
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            {getGreeting()}, {user.name?.split(" ")[0]} 👋
          </h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">
            Berikut ringkasan keuangan kamu hari ini.
          </p>
        </header>

        {/* Hero */}
        <HeroCard
          balance={summary.profit}
          changePercent={summary.totalIncome > 0 ? ((summary.profit / summary.totalIncome) * 100).toFixed(1) : "0"}
          expenseThisWeek={summary.expenseThisWeek}
          expenseToday={summary.expenseToday}
          incomeThisWeek={summary.incomeThisWeek}
        />

        {/* Stats cards */}
        <StatsCards
          expenseThisWeek={summary.expenseThisWeek}
          expenseToday={summary.expenseToday}
          incomeThisWeek={summary.incomeThisWeek}
        />

        {/* Cashflow summary */}
        <CashflowTrendChart
          income={summary.totalIncome}
          expense={summary.totalExpense}
          profit={summary.profit}
        />

        {/* Charts */}
        <section className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
            Analitik
          </p>
          <Suspense fallback={<ChartsSkeleton />}>
            <ChartsSection />
          </Suspense>
        </section>

        {/* Recent + Insights + Wallet Summary */}
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_320px]">
          {/* LEFT: recent transactions */}
          <section className="space-y-3 min-w-0">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
              Aktivitas Terbaru
            </p>
            <Suspense fallback={<RecentSkeleton />}>
              <RecentSection />
            </Suspense>
          </section>

          {/* RIGHT: insights + wallet summary */}
          <div className="space-y-4">
            <AIInsights
              profit={summary.profit}
              expenseWeek={summary.expenseThisWeek}
              expenseMonth={summary.expenseThisMonth}
            />
            {/*
              WalletSummaryCard adalah Client Component yang fetch data sendiri
              via /api/wallet/summary — tidak memblokir SSR dashboard.
              Diklik → navigasi ke /wallet.
            */}
            <WalletSummaryCard />
          </div>
        </div>

      </div>
    </DashboardLayout>
  )
}
