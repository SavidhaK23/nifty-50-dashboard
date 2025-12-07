"use client"

import { useMemo } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { StatCard } from "@/components/dashboard/stat-card"
import { MarketChart } from "@/components/dashboard/market-chart"
import { VolatilityMeter } from "@/components/dashboard/volatility-meter"
import { SentimentBadge } from "@/components/dashboard/sentiment-badge"
import { InsightCard } from "@/components/dashboard/insight-card"
import { TopMovers } from "@/components/dashboard/top-movers"
import { generatePriceHistory, generateMarketOverview, generateNifty50Stocks } from "@/lib/market-data"

export default function HomePage() {
  const priceHistory = useMemo(() => generatePriceHistory(180), [])
  const marketOverview = useMemo(() => generateMarketOverview(), [])
  const stocks = useMemo(() => generateNifty50Stocks(), [])

  const insights = useMemo(() => {
    const insightsList = []

    if (marketOverview.sentiment === "Bullish") {
      insightsList.push("NIFTY50 trading above key moving averages - momentum favors bulls")
    } else if (marketOverview.sentiment === "Bearish") {
      insightsList.push("NIFTY50 below moving averages - consider defensive positioning")
    }

    if (marketOverview.vix.value < marketOverview.vix.mean30d) {
      insightsList.push(`VIX at ${marketOverview.vix.value} is below 30-day mean - low volatility environment`)
    } else {
      insightsList.push(`VIX at ${marketOverview.vix.value} elevated vs 30-day mean - expect larger swings`)
    }

    insightsList.push("IT and Banking sectors showing relative strength this week")
    insightsList.push("Watch for RBI policy announcement impact on rate-sensitive stocks")

    return insightsList
  }, [marketOverview])

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:pl-64">
        <Header
          title="Market Overview"
          subtitle={new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        />

        <div className="p-4 sm:p-6 space-y-6">
          {/* Quick Insights */}
          <InsightCard insights={insights} />

          {/* Key Metrics */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <StatCard
              title="NIFTY50"
              value={marketOverview.nifty50.price.toLocaleString()}
              change={marketOverview.nifty50.changePercent}
              trend={marketOverview.nifty50.change >= 0 ? "up" : "down"}
            />
            <StatCard
              title="India VIX"
              value={marketOverview.vix.value}
              change={marketOverview.vix.change}
              trend={marketOverview.vix.change <= 0 ? "up" : "down"}
            />
            <StatCard
              title="20 DMA"
              value={marketOverview.dma20.toLocaleString()}
              trend={marketOverview.nifty50.price > marketOverview.dma20 ? "up" : "down"}
            />
            <StatCard
              title="50 DMA"
              value={marketOverview.dma50.toLocaleString()}
              trend={marketOverview.nifty50.price > marketOverview.dma50 ? "up" : "down"}
            />
          </div>

          {/* Sentiment & Volatility */}
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-border bg-card p-4">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">Market Sentiment</p>
              <div className="flex items-center justify-between">
                <SentimentBadge sentiment={marketOverview.sentiment} size="lg" />
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">Based on</p>
                  <p className="text-sm text-foreground">DMA Crossover + VIX</p>
                </div>
              </div>
            </div>
            <VolatilityMeter level={marketOverview.volatilityLevel} vixValue={marketOverview.vix.value} />
          </div>

          {/* Price Chart */}
          <div className="rounded-lg border border-border bg-card p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-medium text-foreground">NIFTY50 Price Chart</h3>
              <div className="flex gap-2 text-xs">
                <span className="px-2 py-1 rounded bg-secondary text-secondary-foreground">60D</span>
              </div>
            </div>
            <MarketChart data={priceHistory} height={350} />
          </div>

          {/* Top Movers */}
          <div className="grid gap-4 md:grid-cols-2">
            <TopMovers stocks={stocks} type="gainers" />
            <TopMovers stocks={stocks} type="losers" />
          </div>
        </div>
      </main>
    </div>
  )
}
