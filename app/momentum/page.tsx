"use client"

import { useMemo, useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { generateNifty50Stocks, calculateMomentumScore } from "@/lib/market-data"
import { cn } from "@/lib/utils"
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from "recharts"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Search, Filter } from "lucide-react"

type FilterType = "all" | "high-beta" | "large-cap"

export default function MomentumPage() {
  const [filter, setFilter] = useState<FilterType>("all")
  const [search, setSearch] = useState("")

  const stocks = useMemo(() => generateNifty50Stocks(), [])

  const stocksWithMomentum = useMemo(() => {
    return stocks.map((stock) => ({
      ...stock,
      momentumScore: calculateMomentumScore(stock),
    }))
  }, [stocks])

  const filteredStocks = useMemo(() => {
    let filtered = stocksWithMomentum

    if (filter === "high-beta") {
      filtered = filtered.filter((s) => s.beta > 1.2)
    } else if (filter === "large-cap") {
      filtered = filtered.filter((s) => s.marketCap > 50000)
    }

    if (search) {
      const searchLower = search.toLowerCase()
      filtered = filtered.filter(
        (s) =>
          s.symbol.toLowerCase().includes(searchLower) ||
          s.name.toLowerCase().includes(searchLower) ||
          s.sector.toLowerCase().includes(searchLower),
      )
    }

    return filtered.sort((a, b) => b.momentumScore - a.momentumScore)
  }, [stocksWithMomentum, filter, search])

  const chartData = useMemo(() => {
    return filteredStocks.slice(0, 20).map((s) => ({
      symbol: s.symbol,
      momentum: s.momentumScore,
      positive: s.momentumScore >= 0,
    }))
  }, [filteredStocks])

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:pl-64">
        <Header title="Momentum Score Analyzer" subtitle="momentum_score = price_change(7d) × volume_ratio" />

        <div className="p-4 sm:p-6 space-y-6">
          {/* Filters */}
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search stocks..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-muted-foreground" />
                <div className="flex gap-2">
                  {(["all", "high-beta", "large-cap"] as FilterType[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => setFilter(f)}
                      className={cn(
                        "px-3 py-1.5 text-xs font-medium rounded-full transition-colors",
                        filter === f
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                      )}
                    >
                      {f === "all" ? "All" : f === "high-beta" ? "High Beta" : "Large Cap"}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Momentum Bar Chart */}
          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="text-sm font-medium text-foreground mb-4">Momentum Score Ranking (Top 20)</h3>
            <div className="h-96 overflow-x-auto">
              <ResponsiveContainer width="100%" height="100%" minWidth={800}>
                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.01 260)" />
                  <XAxis
                    dataKey="symbol"
                    tick={{ fill: "oklch(0.65 0 0)", fontSize: 10 }}
                    angle={-45}
                    textAnchor="end"
                    interval={0}
                  />
                  <YAxis
                    tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
                    label={{
                      value: "Momentum Score",
                      angle: -90,
                      position: "insideLeft",
                      fill: "oklch(0.65 0 0)",
                      fontSize: 12,
                    }}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(0.17 0.01 260)",
                      border: "1px solid oklch(0.28 0.01 260)",
                      borderRadius: "8px",
                      color: "oklch(0.95 0 0)",
                    }}
                    formatter={(value: number) => [value.toFixed(2), "Momentum"]}
                  />
                  <Bar dataKey="momentum" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.positive ? "oklch(0.65 0.2 145)" : "oklch(0.55 0.22 25)"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Stock Screener Table */}
          <div className="rounded-lg border border-border bg-card overflow-hidden">
            <div className="border-b border-border px-4 py-3">
              <h3 className="text-sm font-medium text-foreground">Stock Screener ({filteredStocks.length} stocks)</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Stock
                    </th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Sector
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Price
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Change %
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Vol Ratio
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Beta
                    </th>
                    <th className="px-4 py-3 text-right text-xs font-medium text-muted-foreground uppercase tracking-wide">
                      Momentum
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredStocks.slice(0, 15).map((stock) => (
                    <tr key={stock.symbol} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-sm font-medium text-foreground">{stock.symbol}</p>
                          <p className="text-xs text-muted-foreground truncate max-w-[150px]">{stock.name}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="secondary" className="text-xs">
                          {stock.sector}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-foreground">₹{stock.price.toLocaleString()}</td>
                      <td
                        className={cn(
                          "px-4 py-3 text-right text-sm font-medium",
                          stock.changePercent >= 0 ? "text-profit" : "text-loss",
                        )}
                      >
                        {stock.changePercent >= 0 ? "+" : ""}
                        {stock.changePercent}%
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-foreground">
                        {(stock.volume / stock.avgVolume).toFixed(2)}x
                      </td>
                      <td className="px-4 py-3 text-right text-sm text-foreground">{stock.beta}</td>
                      <td
                        className={cn(
                          "px-4 py-3 text-right text-sm font-semibold",
                          stock.momentumScore >= 0 ? "text-profit" : "text-loss",
                        )}
                      >
                        {stock.momentumScore.toFixed(2)}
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
