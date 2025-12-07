import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

interface StatCardProps {
  title: string
  value: string | number
  change?: number
  changeLabel?: string
  trend?: "up" | "down" | "neutral"
  suffix?: string
  className?: string
}

export function StatCard({ title, value, change, changeLabel, trend, suffix, className }: StatCardProps) {
  const getTrendIcon = () => {
    if (trend === "up") return <TrendingUp className="h-4 w-4" />
    if (trend === "down") return <TrendingDown className="h-4 w-4" />
    return <Minus className="h-4 w-4" />
  }

  const getTrendColor = () => {
    if (trend === "up") return "text-profit"
    if (trend === "down") return "text-loss"
    return "text-muted-foreground"
  }

  return (
    <div className={cn("rounded-lg border border-border bg-card p-4", className)}>
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-semibold text-foreground">
          {value}
          {suffix && <span className="text-sm text-muted-foreground ml-1">{suffix}</span>}
        </span>
      </div>
      {change !== undefined && (
        <div className={cn("mt-2 flex items-center gap-1 text-sm", getTrendColor())}>
          {getTrendIcon()}
          <span>
            {change > 0 ? "+" : ""}
            {change}%
          </span>
          {changeLabel && <span className="text-muted-foreground ml-1">{changeLabel}</span>}
        </div>
      )}
    </div>
  )
}
