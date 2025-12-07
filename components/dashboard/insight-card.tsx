import { Lightbulb } from "lucide-react"

interface InsightCardProps {
  insights: string[]
}

export function InsightCard({ insights }: InsightCardProps) {
  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="flex items-center gap-2 mb-3">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-accent/20">
          <Lightbulb className="h-3.5 w-3.5 text-accent" />
        </div>
        <h3 className="text-sm font-medium text-foreground">What Traders Should Watch Today</h3>
      </div>
      <ul className="space-y-2">
        {insights.map((insight, index) => (
          <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
            <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-accent" />
            {insight}
          </li>
        ))}
      </ul>
    </div>
  )
}
