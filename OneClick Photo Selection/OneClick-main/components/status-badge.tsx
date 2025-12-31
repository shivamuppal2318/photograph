import { SelectionStatus } from "@/app/types/albums"
import { RequestStatus } from "@/app/types/oneClickLick"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface StatusBadgeProps {
  status: RequestStatus | SelectionStatus
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  if (status === "complete" || status === "approved") {
    return (
      <Badge
        className={cn(
          "bg-green-100 hover:bg-green-200 text-green-800 pointer-events-none capitalize",
          className
        )}
      >
        {status}
      </Badge>
    )
  }
  if (status === "pending") {
    return (
      <Badge
        className={cn(
          "bg-yellow-400 pointer-events-none capitalize text-gray-800",
          className
        )}
      >
        {status}
      </Badge>
    )
  }
  if (status === "rejected") {
    return (
      <Badge
        variant="destructive"
        className={cn("capitalize pointer-events-none", className)}
      >
        {status}
      </Badge>
    )
  }
  return null
}
