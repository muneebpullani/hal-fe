import * as React from "react"
import { Bell } from "lucide-react"

import { Badge } from "~/components/ui/badge"
import { cn } from "~/lib/utils"

interface NotificationBadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  count?: number
}

export function NotificationBadge({ count = 0, className, ...props }: NotificationBadgeProps) {
  if (count === 0) {
    return (
      <div className={cn("flex items-center justify-center", className)} {...props}>
        <Bell className="h-4 w-4" />
      </div>
    )
  }

  return (
    <div className={cn("relative", className)} {...props}>
      <Bell className="h-4 w-4" />
      <Badge 
        variant="destructive" 
        className="absolute -top-2 -right-2 h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs"
      >
        {count > 99 ? '99+' : count}
      </Badge>
    </div>
  )
}
