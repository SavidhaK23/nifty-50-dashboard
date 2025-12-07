"use client"

import { useMemo } from "react"
import { Sidebar } from "@/components/dashboard/sidebar"
import { Header } from "@/components/dashboard/header"
import { generateSectorData } from "@/lib/market-data"
import { cn } from "@/lib/utils"
import {
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  ZAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
  BarChart,
  Bar,
  CartesianGrid,
} from "recharts"
import { Lightbulb } from "lucide-react"

export default function SectorsPage() {
  const sectorData = useMemo(() => generateSectorData(), [])

  const sortedByRS = useMemo(
    () => [...sectorData].sort((a, b) => b.relativeStrength - a.relativeStrength),
    [sectorData],
  )

  const bubbleData = useMemo(
    () =>
      sectorData.map((s) => ({
        name: s.name.replace("NIFTY ", ""),
        x: s.changePercent,
        y: s.volatility,
        z: Math.abs(s.momentum) * 10 + 100,
        momentum: s.momentum,
      })),
    [sectorData],
  )

  const getHeatmapColor = (change: number) => {
    if (change >= 2) return "bg-profit"
    if (change >= 1) return "bg-profit/70"
    if (change >= 0) return "bg-profit/40"
    if (change >= -1) return "bg-loss/40"
    if (change >= -2) return "bg-loss/70"
    return "bg-loss"
  }

  const rotationInsight = useMemo(() => {
    const topSector = sortedByRS[0]
    const bottomSector = sortedByRS[sortedByRS.length - 1]
    return `Money flowing into ${topSector.name.replace("NIFTY ", "")} (RS: ${topSector.relativeStrength}) and rotating out of ${bottomSector.name.replace("NIFTY ", "")} (RS: ${bottomSector.relativeStrength}). Consider sector rotation strategies.`
  }, [sortedByRS])

  return (
    <div className="min-h-screen bg-background">
      <Sidebar />
      <main className="lg:pl-64">
        <Header title="Sector Rotation Monitor" subtitle="Track sector performance and rotation trends" />

        <div className="p-4 sm:p-6 space-y-6">
          {/* Sector Heatmap */}
          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="text-sm font-medium text-foreground mb-4">Sector Performance Heatmap</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {sectorData.map((sector) => (
                <div
                  key={sector.symbol}
                  className={cn(
                    "rounded-lg p-3 text-center transition-transform hover:scale-105",
                    getHeatmapColor(sector.changePercent),
                  )}
                >
                  <p className="text-xs font-medium text-foreground truncate">{sector.name.replace("NIFTY ", "")}</p>
                  <p className="text-lg font-semibold text-foreground mt-1">
                    {sector.changePercent >= 0 ? "+" : ""}
                    {sector.changePercent}%
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Relative Strength Ranking */}
          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="text-sm font-medium text-foreground mb-4">Relative Strength Ranking (1-10)</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={sortedByRS} layout="vertical" margin={{ top: 5, right: 30, left: 80, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.01 260)" />
                  <XAxis type="number" domain={[0, 10]} tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }} />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
                    tickFormatter={(value) => value.replace("NIFTY ", "")}
                    width={70}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(0.17 0.01 260)",
                      border: "1px solid oklch(0.28 0.01 260)",
                      borderRadius: "8px",
                      color: "oklch(0.95 0 0)",
                    }}
                  />
                  <Bar dataKey="relativeStrength" radius={[0, 4, 4, 0]}>
                    {sortedByRS.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          entry.relativeStrength >= 7
                            ? "oklch(0.65 0.2 145)"
                            : entry.relativeStrength >= 4
                              ? "oklch(0.75 0.15 80)"
                              : "oklch(0.55 0.22 25)"
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bubble Chart: Performance vs Volatility */}
          <div className="rounded-lg border border-border bg-card p-4">
            <h3 className="text-sm font-medium text-foreground mb-4">Performance vs Volatility</h3>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.01 260)" />
                  <XAxis
                    type="number"
                    dataKey="x"
                    name="Performance"
                    unit="%"
                    tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
                    label={{
                      value: "Performance (%)",
                      position: "bottom",
                      fill: "oklch(0.65 0 0)",
                      fontSize: 12,
                    }}
                  />
                  <YAxis
                    type="number"
                    dataKey="y"
                    name="Volatility"
                    tick={{ fill: "oklch(0.65 0 0)", fontSize: 11 }}
                    label={{
                      value: "Volatility",
                      angle: -90,
                      position: "insideLeft",
                      fill: "oklch(0.65 0 0)",
                      fontSize: 12,
                    }}
                  />
                  <ZAxis type="number" dataKey="z" range={[100, 500]} />
                  <Tooltip
                    cursor={{ strokeDasharray: "3 3" }}
                    contentStyle={{
                      backgroundColor: "oklch(0.17 0.01 260)",
                      border: "1px solid oklch(0.28 0.01 260)",
                      borderRadius: "8px",
                      color: "oklch(0.95 0 0)",
                    }}
                    formatter={(value: number, name: string) => [
                      name === "Performance" ? `${value}%` : value.toFixed(1),
                      name,
                    ]}
                  />
                  <Scatter name="Sectors" data={bubbleData}>
                    {bubbleData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.momentum >= 0 ? "oklch(0.65 0.2 145)" : "oklch(0.55 0.22 25)"}
                        fillOpacity={0.7}
                      />
                    ))}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 flex flex-wrap gap-2 justify-center text-xs text-muted-foreground">
              {bubbleData.map((sector) => (
                <span key={sector.name} className="px-2 py-1 rounded bg-secondary">
                  {sector.name}
                </span>
              ))}
            </div>
          </div>

          {/* Rotation Insight */}
          <div className="rounded-lg border border-accent/30 bg-accent/10 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/20 flex-shrink-0">
                <Lightbulb className="h-4 w-4 text-accent" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-foreground mb-1">Sector Rotation Insight</h3>
                <p className="text-sm text-muted-foreground">{rotationInsight}</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
