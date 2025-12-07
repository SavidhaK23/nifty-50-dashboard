"use client"

import { useMemo } from "react"
import { Area, AreaChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts"
import type { CandleData } from "@/lib/market-data"

interface MarketChartProps {
  data: CandleData[]
  height?: number
}

export function MarketChart({ data, height = 300 }: MarketChartProps) {
  const chartData = useMemo(() => {
    return data.slice(-60).map((d) => ({
      date: d.date,
      price: d.close,
    }))
  }, [data])

  const isPositive = chartData.length > 1 && chartData[chartData.length - 1].price >= chartData[0].price

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="5%"
                stopColor={isPositive ? "oklch(0.65 0.2 145)" : "oklch(0.55 0.22 25)"}
                stopOpacity={0.3}
              />
              <stop
                offset="95%"
                stopColor={isPositive ? "oklch(0.65 0.2 145)" : "oklch(0.55 0.22 25)"}
                stopOpacity={0}
              />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.01 260)" />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
            tickFormatter={(value) => {
              const date = new Date(value)
              return `${date.getDate()}/${date.getMonth() + 1}`
            }}
          />
          <YAxis
            domain={["dataMin - 100", "dataMax + 100"]}
            axisLine={false}
            tickLine={false}
            tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
            tickFormatter={(value) => value.toLocaleString()}
            width={60}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "oklch(0.17 0.01 260)",
              border: "1px solid oklch(0.28 0.01 260)",
              borderRadius: "8px",
              color: "oklch(0.95 0 0)",
            }}
            labelFormatter={(value) => new Date(value).toLocaleDateString()}
            formatter={(value: number) => [value.toLocaleString(), "NIFTY50"]}
          />
          <Area
            type="monotone"
            dataKey="price"
            stroke={isPositive ? "oklch(0.65 0.2 145)" : "oklch(0.55 0.22 25)"}
            strokeWidth={2}
            fill="url(#colorPrice)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}
