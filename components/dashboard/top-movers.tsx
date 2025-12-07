"use client"

import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown } from "lucide-react"
import type { StockData } from "@/lib/market-data"

interface TopMoversProps {
  stocks: StockData[]
  type: "gainers" | "losers"
}

export function TopMovers({ stocks, type }: TopMoversProps) {
  const sorted = [...stocks]
    .sort((a, b) => (type === "gainers" ? b.changePercent - a.changePercent : a.changePercent - b.changePercent))
    .slice(0, 5)

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="border-b border-border px-4 py-3">
        <h3 className="text-sm font-medium text-foreground flex items-center gap-2">
          {type === "gainers" ? (
            <>
              <TrendingUp className="h-4 w-4 text-profit" />
              Top Gainers
            </>
          ) : (
            <>
              <TrendingDown className="h-4 w-4 text-loss" />
              Top Losers
            </>
          )}
        </h3>
      </div>
      <div className="divide-y divide-border">
        {sorted.map((stock) => (
          <div
            key={stock.symbol}
            className="flex items-center justify-between px-4 py-3 hover:bg-muted/50 transition-colors"
          >
            <div>
              <p className="text-sm font-medium text-foreground">{stock.symbol}</p>
              <p className="text-xs text-muted-foreground truncate max-w-[120px]">{stock.name}</p>
            </div>
            <div className="text-right">
              <p className="text-sm font-medium text-foreground">₹{stock.price.toLocaleString()}</p>
              <p className={cn("text-xs font-medium", stock.changePercent >= 0 ? "text-profit" : "text-loss")}>
                {stock.changePercent >= 0 ? "+" : ""}
                {stock.changePercent}%
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
