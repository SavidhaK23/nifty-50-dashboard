"use client"

import { useMemo } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { StatCard } from "@/components/dashboard/stat-card"
import { generateBacktestResults } from "@/lib/market-data"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
  ReferenceLine,
} from "recharts"
import { Button } from "@/components/ui/button"
import { Download, Info } from "lucide-react"

export default function BacktestPage() {
  const backtestResults = useMemo(() => generateBacktestResults(180), [])

  const metrics = useMemo(() => {
    const finalStrategy = backtestResults[backtestResults.length - 1].strategyPnL
    const finalBenchmark = backtestResults[backtestResults.length - 1].benchmarkPnL

    const buySignals = backtestResults.filter((r) => r.signal === "Buy").length
    const sellSignals = backtestResults.filter((r) => r.signal === "Sell").length
    const totalSignals = buySignals + sellSignals

    // Calculate max drawdown
    let maxDrawdown = 0
    let peak = 0
    backtestResults.forEach((r) => {
      if (r.strategyPnL > peak) peak = r.strategyPnL
      const drawdown = ((peak - r.strategyPnL) / (peak || 1)) * 100
      if (drawdown > maxDrawdown) maxDrawdown = drawdown
    })

    // Simple win rate calculation
    let wins = 0
    for (let i = 1; i < backtestResults.length; i++) {
      if (backtestResults[i].strategyPnL > backtestResults[i - 1].strategyPnL) wins++
    }
    const winRate = (wins / (backtestResults.length - 1)) * 100

    // Simple Sharpe-like ratio
    const returns = backtestResults.slice(1).map((r, i) => r.strategyPnL - backtestResults[i].strategyPnL)
    const avgReturn = returns.reduce((a, b) => a + b, 0) / returns.length
    const stdDev = Math.sqrt(returns.reduce((sum, r) => sum + Math.pow(r - avgReturn, 2), 0) / returns.length)
    const sharpe = stdDev > 0 ? (avgReturn / stdDev) * Math.sqrt(252) : 0

    return {
      strategyReturn: finalStrategy,
      benchmarkReturn: finalBenchmark,
      alpha: finalStrategy - finalBenchmark,
      winRate: Math.round(winRate * 10) / 10,
      maxDrawdown: Math.round(maxDrawdown * 10) / 10,
      sharpe: Math.round(sharpe * 100) / 100,
      totalTrades: totalSignals,
    }
  }, [backtestResults])

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:pl-64">
        <Header title="Trading Signal Backtest" subtitle="6-month historical performance analysis" />

        <div className="p-4 sm:p-6 space-y-6">
          {/* Signal Rules */}
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-start gap-3">
              <Info className="h-5 w-5 text-accent flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-medium text-foreground mb-2">Signal Rules</h3>
                <div className="grid gap-2 text-sm text-muted-foreground md:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-profit" />
                    <span>BUY: Momentum Score &gt; 0 AND VIX &lt; threshold</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-loss" />
                    <span>SELL: Momentum Score &lt; 0 AND VIX rising</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              title="Strategy Return"
              value={`${metrics.strategyReturn >= 0 ? "+" : ""}${metrics.strategyReturn.toFixed(1)}%`}
              trend={metrics.strategyReturn >= 0 ? "up" : "down"}
              className={metrics.strategyReturn >= 0 ? "border-profit/30" : "border-loss/30"}
            />
            <StatCard
              title="Benchmark Return"
              value={`${metrics.benchmarkReturn >= 0 ? "+" : ""}${metrics.benchmarkReturn.toFixed(1)}%`}
              trend={metrics.benchmarkReturn >= 0 ? "up" : "down"}
            />
            <StatCard
              title="Alpha"
              value={`${metrics.alpha >= 0 ? "+" : ""}${metrics.alpha.toFixed(1)}%`}
              trend={metrics.alpha >= 0 ? "up" : "down"}
            />
            <StatCard title="Win Rate" value={`${metrics.winRate}%`} trend={metrics.winRate >= 50 ? "up" : "down"} />
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <StatCard title="Max Drawdown" value={`-${metrics.maxDrawdown}%`} trend="down" className="border-loss/30" />
            <StatCard
              title="Sharpe Ratio"
              value={metrics.sharpe.toFixed(2)}
              trend={metrics.sharpe >= 1 ? "up" : metrics.sharpe >= 0 ? "neutral" : "down"}
            />
            <StatCard title="Total Trades" value={metrics.totalTrades} trend="neutral" />
          </div>

          {/* P&L Chart */}
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-foreground">Strategy vs NIFTY50 Benchmark (6 Months)</h3>
              <Button variant="outline" size="sm" className="gap-2 bg-transparent">
                <Download className="h-4 w-4" />
                Export PDF
              </Button>
            </div>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={backtestResults} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.01 260)" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
                    tickFormatter={(value) => {
                      const date = new Date(value)
                      return `${date.getDate()}/${date.getMonth() + 1}`
                    }}
                  />
                  <YAxis tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }} tickFormatter={(value) => `${value}%`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(0.17 0.01 260)",
                      border: "1px solid oklch(0.28 0.01 260)",
                      borderRadius: "8px",
                      color: "oklch(0.95 0 0)",
                    }}
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                    formatter={(value: number, name: string) => [
                      `${value.toFixed(2)}%`,
                      name === "strategyPnL" ? "Strategy" : "Benchmark",
                    ]}
                  />
                  <Legend formatter={(value) => (value === "strategyPnL" ? "Strategy" : "Benchmark")} />
                  <ReferenceLine y={0} stroke="oklch(0.5 0 0)" strokeDasharray="3 3" />
                  <Line
                    type="monotone"
                    dataKey="strategyPnL"
                    stroke="oklch(0.65 0.2 145)"
                    strokeWidth={2}
                    dot={false}
                  />
                  <Line
                    type="monotone"
                    dataKey="benchmarkPnL"
                    stroke="oklch(0.55 0.18 250)"
                    strokeWidth={2}
                    dot={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Trade Log */}
          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="border-b border-border px-4 py-3">
              <h3 className="text-sm font-medium text-foreground">Recent Signals</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Date</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase">Signal</th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase">
                      Strategy P&L
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase">
                      Benchmark P&L
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {backtestResults
                    .filter((r) => r.signal !== "Hold")
                    .slice(-10)
                    .reverse()
                    .map((result, i) => (
                      <tr key={i} className="hover:bg-muted/30">
                        <td className="px-4 py-3 text-sm text-foreground">
                          {new Date(result.date).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`inline-flex px-2 py-1 text-xs font-medium rounded ${
                              result.signal === "Buy" ? "bg-profit/20 text-profit" : "bg-loss/20 text-loss"
                            }`}
                          >
                            {result.signal}
                          </span>
                        </td>
                        <td
                          className={`px-4 py-3 text-right text-sm font-medium ${
                            result.strategyPnL >= 0 ? "text-profit" : "text-loss"
                          }`}
                        >
                          {result.strategyPnL >= 0 ? "+" : ""}
                          {result.strategyPnL.toFixed(2)}%
                        </td>
                        <td
                          className={`px-4 py-3 text-right text-sm ${
                            result.benchmarkPnL >= 0 ? "text-profit" : "text-loss"
                          }`}
                        >
                          {result.benchmarkPnL >= 0 ? "+" : ""}
                          {result.benchmarkPnL.toFixed(2)}%
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
