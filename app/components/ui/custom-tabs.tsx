import * as React from "react"
import { cn } from "~/lib/utils"

interface CustomTabsProps {
  value: string
  children: React.ReactNode
  className?: string
}

interface CustomTabsListProps {
  children: React.ReactNode
  className?: string
}

interface CustomTabsTriggerProps {
  value: string
  children: React.ReactNode
  className?: string
  isActive?: boolean
  onClick?: () => void
}

interface CustomTabsContentProps {
  value: string
  children: React.ReactNode
  className?: string
  isActive?: boolean
}

const CustomTabs = React.forwardRef<HTMLDivElement, CustomTabsProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("w-full", className)}
      {...props}
    />
  )
)
CustomTabs.displayName = "CustomTabs"

const CustomTabsList = React.forwardRef<HTMLDivElement, CustomTabsListProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "inline-flex h-10 items-center justify-center rounded-lg p-1 text-muted-foreground",
        className
      )}
      style={{
        backgroundColor: 'hsl(0 0% 96.1%)', // Light gray background
      }}
      {...props}
    >
      {children}
    </div>
  )
)
CustomTabsList.displayName = "CustomTabsList"

const CustomTabsTrigger = React.forwardRef<HTMLButtonElement, CustomTabsTriggerProps>(
  ({ className, value, children, isActive, onClick, ...props }, ref) => (
    <button
      ref={ref}
      onClick={onClick}
      className={cn(
        "inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium transition-all focus-visible:outline-none disabled:pointer-events-none disabled:opacity-50",
        isActive 
          ? "text-foreground shadow-sm" 
          : "text-muted-foreground hover:text-foreground",
        className
      )}
      style={isActive ? {
        backgroundColor: 'hsl(0 0% 100%)', // White background for active tab
      } : undefined}
      {...props}
    >
      {children}
    </button>
  )
)
CustomTabsTrigger.displayName = "CustomTabsTrigger"

const CustomTabsContent = React.forwardRef<HTMLDivElement, CustomTabsContentProps>(
  ({ className, value, children, isActive, ...props }, ref) => {
    if (!isActive) return null;
    
    return (
      <div
        ref={ref}
        className={cn(
          "mt-6 ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)
CustomTabsContent.displayName = "CustomTabsContent"

export {
  CustomTabs,
  CustomTabsList,
  CustomTabsTrigger,
  CustomTabsContent,
}
