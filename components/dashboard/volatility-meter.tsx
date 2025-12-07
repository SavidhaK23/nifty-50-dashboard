"use client"

import { cn } from "@/lib/utils"

interface VolatilityMeterProps {
  level: "Low" | "Medium" | "High" | "Extreme"
  vixValue: number
}

const levelConfig = {
  Low: { color: "bg-profit", width: "25%", text: "Low Volatility" },
  Medium: { color: "bg-warning", width: "50%", text: "Medium Volatility" },
  High: { color: "bg-orange-500", width: "75%", text: "High Volatility" },
  Extreme: { color: "bg-loss", width: "100%", text: "Extreme Volatility" },
}

export function VolatilityMeter({ level, vixValue }: VolatilityMeterProps) {
  const config = levelConfig[level]

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center justify-between mb-3">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Volatility Meter</p>
        <span className="text-sm font-medium text-foreground">VIX: {vixValue}</span>
      </div>

      <div className="relative h-3 rounded-full bg-secondary overflow-hidden">
        <div
          className={cn("absolute left-0 top-0 h-full rounded-full transition-all duration-500", config.color)}
          style={{ width: config.width }}
        />
      </div>

      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>Low</span>
        <span
          className={cn(
            "font-medium",
            level === "Low" && "text-profit",
            level === "Medium" && "text-warning",
            level === "High" && "text-orange-500",
            level === "Extreme" && "text-loss",
          )}
        >
          {config.text}
        </span>
        <span>Extreme</span>
      </div>
    </div>
  )
}
