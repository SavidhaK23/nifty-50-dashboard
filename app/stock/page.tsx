"use client"

import { useMemo, useState } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import {
  generateNifty50Stocks,
  generatePriceHistory,
  calculateRSI,
  calculateMACD,
  type StockData,
} from "@/lib/market-data"
import { cn } from "@/lib/utils"
import {
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
  Area,
} from "recharts"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Lightbulb, TrendingUp, TrendingDown, Activity } from "lucide-react"

export default function StockPage() {
  const stocks = useMemo(() => generateNifty50Stocks(), [])
  const [selectedStock, setSelectedStock] = useState<StockData>(stocks[0])

  const priceHistory = useMemo(() => generatePriceHistory(90), [])
  const rsi = useMemo(() => calculateRSI(priceHistory), [priceHistory])
  const macd = useMemo(() => calculateMACD(priceHistory), [priceHistory])

  const chartData = useMemo(() => {
    return priceHistory.map((d, i) => ({
      date: d.date,
      open: d.open,
      high: d.high,
      low: d.low,
      close: d.close,
      volume: d.volume,
      rsi: rsi[i],
      macd: macd.macd[i],
      signal: macd.signal[i],
      histogram: macd.histogram[i],
    }))
  }, [priceHistory, rsi, macd])

  const latestRSI = rsi[rsi.length - 1]
  const latestMACD = macd.macd[macd.macd.length - 1]

  const aiInsight = useMemo(() => {
    const rsiLevel = latestRSI > 70 ? "overbought" : latestRSI < 30 ? "oversold" : "neutral"
    const macdTrend = latestMACD > 0 ? "bullish" : "bearish"
    const priceAbove50DMA = selectedStock.price > selectedStock.low52w * 1.15

    let insight = `${selectedStock.symbol} is showing ${macdTrend} momentum with MACD at ${latestMACD.toFixed(2)}. `

    if (rsiLevel === "overbought") {
      insight += `RSI at ${latestRSI.toFixed(0)} indicates overbought conditions - consider taking profits or waiting for a pullback. `
    } else if (rsiLevel === "oversold") {
      insight += `RSI at ${latestRSI.toFixed(0)} suggests oversold territory - potential bounce opportunity. `
    } else {
      insight += `RSI at ${latestRSI.toFixed(0)} is in neutral zone. `
    }

    if (priceAbove50DMA) {
      insight += "Price remains above key support levels. "
    }

    insight += `Risk/Reward: ${selectedStock.beta > 1.2 ? "High volatility stock - size positions accordingly." : "Moderate volatility - standard position sizing."}`

    return insight
  }, [selectedStock, latestRSI, latestMACD])

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:pl-64">
        <Header title="Stock Dashboard" subtitle="Technical analysis with AI-powered insights" />

        <div className="p-4 sm:p-6 space-y-6">
          {/* Stock Selector */}
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-4">
                <Select
                  value={selectedStock.symbol}
                  onValueChange={(value) => {
                    const stock = stocks.find((s) => s.symbol === value)
                    if (stock) setSelectedStock(stock)
                  }}
                >
                  <SelectTrigger className="w-48">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {stocks.map((stock) => (
                      <SelectItem key={stock.symbol} value={stock.symbol}>
                        {stock.symbol}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div>
                  <p className="text-lg font-semibold text-foreground">₹{selectedStock.price.toLocaleString()}</p>
                  <p
                    className={cn(
                      "text-sm font-medium",
                      selectedStock.changePercent >= 0 ? "text-profit" : "text-loss",
                    )}
                  >
                    {selectedStock.changePercent >= 0 ? "+" : ""}
                    {selectedStock.change.toFixed(2)} ({selectedStock.changePercent}%)
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">{selectedStock.sector}</Badge>
                <Badge variant="outline">Beta: {selectedStock.beta}</Badge>
                <Badge variant="outline">P/E: {selectedStock.pe}</Badge>
              </div>
            </div>
          </div>

          {/* Price & Volume Chart */}
          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="text-sm font-medium text-foreground mb-4">Price & Volume (90 Days)</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.01 260)" />
                  <XAxis
                    dataKey="date"
                    tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
                    tickFormatter={(value) => {
                      const date = new Date(value)
                      return `${date.getDate()}/${date.getMonth() + 1}`
                    }}
                  />
                  <YAxis
                    yAxisId="price"
                    orientation="right"
                    tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
                    domain={["dataMin - 100", "dataMax + 100"]}
                  />
                  <YAxis
                    yAxisId="volume"
                    orientation="left"
                    tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
                    tickFormatter={(v) => `${(v / 1000000).toFixed(0)}M`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(0.17 0.01 260)",
                      border: "1px solid oklch(0.28 0.01 260)",
                      borderRadius: "8px",
                      color: "oklch(0.95 0 0)",
                    }}
                    labelFormatter={(value) => new Date(value).toLocaleDateString()}
                  />
                  <Bar yAxisId="volume" dataKey="volume" fill="oklch(0.55 0.18 250)" opacity={0.3} />
                  <Area
                    yAxisId="price"
                    type="monotone"
                    dataKey="close"
                    stroke="oklch(0.65 0.2 145)"
                    fill="oklch(0.65 0.2 145)"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* RSI Chart */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-foreground">RSI (14)</h3>
                <Badge variant={latestRSI > 70 ? "destructive" : latestRSI < 30 ? "default" : "secondary"}>
                  {latestRSI.toFixed(0)}
                </Badge>
              </div>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.01 260)" />
                    <XAxis dataKey="date" hide />
                    <YAxis domain={[0, 100]} tick={{ fill: "oklch(0.65 0 0)", fontSize: 10 }} />
                    <ReferenceLine y={70} stroke="oklch(0.55 0.22 25)" strokeDasharray="3 3" />
                    <ReferenceLine y={30} stroke="oklch(0.65 0.2 145)" strokeDasharray="3 3" />
                    <Line type="monotone" dataKey="rsi" stroke="oklch(0.75 0.15 80)" strokeWidth={2} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                <span className="text-profit">Oversold (&lt;30)</span>
                <span className="text-loss">Overbought (&gt;70)</span>
              </div>
            </div>

            {/* MACD Chart */}
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-foreground">MACD</h3>
                <Badge variant={latestMACD > 0 ? "default" : "destructive"}>{latestMACD.toFixed(2)}</Badge>
              </div>
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={chartData} margin={{ top: 5, right: 5, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.01 260)" />
                    <XAxis dataKey="date" hide />
                    <YAxis tick={{ fill: "oklch(0.65 0 0)", fontSize: 10 }} />
                    <ReferenceLine y={0} stroke="oklch(0.5 0 0)" />
                    <Bar dataKey="histogram">
                      {chartData.map((entry, index) => (
                        <Bar
                          key={`bar-${index}`}
                          dataKey="histogram"
                          fill={entry.histogram >= 0 ? "oklch(0.65 0.2 145)" : "oklch(0.55 0.22 25)"}
                        />
                      ))}
                    </Bar>
                    <Line type="monotone" dataKey="macd" stroke="oklch(0.55 0.18 250)" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="signal" stroke="oklch(0.75 0.15 80)" strokeWidth={1} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Key Stats */}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground uppercase">52W High</p>
              <p className="text-lg font-semibold text-foreground mt-1">₹{selectedStock.high52w.toLocaleString()}</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground uppercase">52W Low</p>
              <p className="text-lg font-semibold text-foreground mt-1">₹{selectedStock.low52w.toLocaleString()}</p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground uppercase">Volume</p>
              <p className="text-lg font-semibold text-foreground mt-1">
                {(selectedStock.volume / 1000000).toFixed(1)}M
              </p>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs text-muted-foreground uppercase">Avg Volume</p>
              <p className="text-lg font-semibold text-foreground mt-1">
                {(selectedStock.avgVolume / 1000000).toFixed(1)}M
              </p>
            </div>
          </div>

          {/* AI Insight */}
          <div className="rounded-lg border border-accent/30 bg-accent/10 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 flex-shrink-0">
                <Lightbulb className="h-4 w-4 text-accent" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Risk/Reward Insight
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{aiInsight}</p>
                <div className="mt-3 flex items-center gap-4">
                  <div className="flex items-center gap-1 text-sm">
                    {latestMACD > 0 ? (
                      <>
                        <TrendingUp className="h-4 w-4 text-profit" />
                        <span className="text-profit">Bullish MACD</span>
                      </>
                    ) : (
                      <>
                        <TrendingDown className="h-4 w-4 text-loss" />
                        <span className="text-loss">Bearish MACD</span>
                      </>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <span
                      className={cn(
                        latestRSI > 70 ? "text-loss" : latestRSI < 30 ? "text-profit" : "text-muted-foreground",
                      )}
                    >
                      RSI {latestRSI > 70 ? "Overbought" : latestRSI < 30 ? "Oversold" : "Neutral"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
