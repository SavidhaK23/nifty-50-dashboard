import { cn } from "@/lib/utils"
import { TrendingUp, TrendingDown, Minus } from "lucide-react"

interface SentimentBadgeProps {
  sentiment: "Bullish" | "Bearish" | "Neutral"
  size?: "sm" | "md" | "lg"
}

export function SentimentBadge({ sentiment, size = "md" }: SentimentBadgeProps) {
  const config = {
    Bullish: {
      icon: TrendingUp,
      bg: "bg-profit/10",
      text: "text-profit",
      border: "border-profit/30",
    },
    Bearish: {
      icon: TrendingDown,
      bg: "bg-loss/10",
      text: "text-loss",
      border: "border-loss/30",
    },
    Neutral: {
      icon: Minus,
      bg: "bg-muted",
      text: "text-muted-foreground",
      border: "border-muted-foreground/30",
    },
  }

  const sizeConfig = {
    sm: "px-2 py-1 text-xs gap-1",
    md: "px-3 py-1.5 text-sm gap-1.5",
    lg: "px-4 py-2 text-base gap-2",
  }

  const iconSize = {
    sm: "h-3 w-3",
    md: "h-4 w-4",
    lg: "h-5 w-5",
  }

  const { icon: Icon, bg, text, border } = config[sentiment]

  return (
    <div className={cn("inline-flex items-center rounded-full border font-medium", bg, text, border, sizeConfig[size])}>
      <Icon className={iconSize[size]} />
      <span>{sentiment}</span>
    </div>
  )
}
