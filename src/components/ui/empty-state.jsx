import { FileQuestion } from "lucide-react"
import { cn } from "../../utils/cn"

export function EmptyState({ 
  icon: Icon = FileQuestion,
  title = "No data found",
  description = "There is no data to display at the moment.",
  action,
  className 
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center py-12 px-4 text-center", className)}>
      <Icon className="h-12 w-12 text-muted-foreground mb-4" />
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground mb-4 max-w-sm">{description}</p>
      {action && <div>{action}</div>}
    </div>
  )
}
