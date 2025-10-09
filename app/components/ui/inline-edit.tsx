"use client"

import * as React from "react"
import { cn } from "~/lib/utils"
import { Input } from "./input"
import { Button } from "./button"
import { Check, X, Edit3 } from "lucide-react"

export interface InlineEditProps {
  value: string
  onSave: (value: string) => void
  onCancel?: () => void
  placeholder?: string
  className?: string
  inputClassName?: string
  disabled?: boolean
  multiline?: boolean
  maxLength?: number
  validate?: (value: string) => string | null // Return error message or null
  children?: React.ReactNode
}

export const InlineEdit = React.forwardRef<HTMLDivElement, InlineEditProps>(
  ({
    value,
    onSave,
    onCancel,
    placeholder = "Click to edit",
    className,
    inputClassName,
    disabled = false,
    multiline = false,
    maxLength,
    validate,
    children,
    ...props
  }, ref) => {
    const [isEditing, setIsEditing] = React.useState(false)
    const [editValue, setEditValue] = React.useState(value)
    const [error, setError] = React.useState<string | null>(null)
    const inputRef = React.useRef<HTMLInputElement | HTMLTextAreaElement>(null)

    // Update edit value when prop value changes
    React.useEffect(() => {
      setEditValue(value)
    }, [value])

    // Focus input when entering edit mode
    React.useEffect(() => {
      if (isEditing && inputRef.current) {
        inputRef.current.focus()
        inputRef.current.select()
      }
    }, [isEditing])

    const handleStartEdit = () => {
      if (disabled) return
      setEditValue(value)
      setError(null)
      setIsEditing(true)
    }

    const handleSave = () => {
      const trimmedValue = editValue.trim()
      
      // Validate if validator provided
      if (validate) {
        const validationError = validate(trimmedValue)
        if (validationError) {
          setError(validationError)
          return
        }
      }

      // Check if value actually changed
      if (trimmedValue === value) {
        setIsEditing(false)
        return
      }

      onSave(trimmedValue)
      setIsEditing(false)
      setError(null)
    }

    const handleCancel = () => {
      setEditValue(value)
      setError(null)
      setIsEditing(false)
      onCancel?.()
    }

    const handleKeyDown = (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && !multiline) {
        e.preventDefault()
        handleSave()
      } else if (e.key === 'Escape') {
        e.preventDefault()
        handleCancel()
      }
    }

    const handleBlur = (e: React.FocusEvent) => {
      // Only blur if focus is moving outside the component
      if (!e.currentTarget.contains(e.relatedTarget as Node)) {
        handleSave()
      }
    }

    if (isEditing) {
      return (
        <div ref={ref} className={cn("flex items-center gap-2", className)} {...props}>
          <div className="flex-1">
            {multiline ? (
              <textarea
                ref={inputRef as React.RefObject<HTMLTextAreaElement>}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleBlur}
                placeholder={placeholder}
                maxLength={maxLength}
                className={cn(
                  "min-h-[1.5rem] resize-none border-none shadow-none bg-transparent px-0 py-1 focus-visible:ring-0 focus-visible:ring-offset-0",
                  error && "text-destructive",
                  inputClassName
                )}
                rows={1}
              />
            ) : (
              <Input
                ref={inputRef as React.RefObject<HTMLInputElement>}
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onKeyDown={handleKeyDown}
                onBlur={handleBlur}
                placeholder={placeholder}
                maxLength={maxLength}
                className={cn(
                  "h-auto border-none shadow-none bg-transparent px-0 py-1 focus-visible:ring-0 focus-visible:ring-offset-0",
                  error && "text-destructive",
                  inputClassName
                )}
              />
            )}
            {error && (
              <p className="text-sm text-destructive mt-1">{error}</p>
            )}
          </div>
          <div className="flex items-center gap-1">
            <Button
              size="sm"
              variant="ghost"
              onClick={handleSave}
              className="h-6 w-6 p-0"
            >
              <Check className="h-3 w-3" />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleCancel}
              className="h-6 w-6 p-0"
            >
              <X className="h-3 w-3" />
            </Button>
          </div>
        </div>
      )
    }

    return (
      <div
        ref={ref}
        className={cn(
          "cursor-pointer hover:bg-muted/50 rounded-sm px-1 py-0.5 transition-colors group flex items-center gap-1",
          disabled && "cursor-not-allowed opacity-50",
          className
        )}
        onClick={handleStartEdit}
        {...props}
      >
        {children || (
          <span className={cn(
            "text-muted-foreground",
            value && "text-foreground"
          )}>
            {value || placeholder}
          </span>
        )}
        {!disabled && (
          <Edit3 className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
        )}
      </div>
    )
  }
)

InlineEdit.displayName = "InlineEdit"

// Specialized components for common use cases
export const InlineEditTitle = React.forwardRef<HTMLDivElement, Omit<InlineEditProps, 'multiline'>>(
  ({ className, inputClassName, children, ...props }, ref) => (
    <InlineEdit
      ref={ref}
      className={cn("group w-full", className)}
      inputClassName={cn("scroll-m-20 text-4xl font-extrabold tracking-tight text-balance h-auto py-1 px-0 border-none shadow-none bg-transparent w-full min-w-[300px]", inputClassName)}
      {...props}
    >
      {children || (
        <h1 className="scroll-m-20 text-4xl font-extrabold tracking-tight text-balance">
          {props.value || props.placeholder}
        </h1>
      )}
    </InlineEdit>
  )
)

InlineEditTitle.displayName = "InlineEditTitle"

export const InlineEditDescription = React.forwardRef<HTMLDivElement, Omit<InlineEditProps, 'multiline'>>(
  ({ className, inputClassName, children, ...props }, ref) => (
    <InlineEdit
      ref={ref}
      multiline
      className={cn("group w-full", className)}
      inputClassName={cn("text-muted-foreground leading-7 min-h-[1.5rem] resize-none border-none shadow-none bg-transparent px-0 py-1 w-full min-w-[400px]", inputClassName)}
      {...props}
    >
      {children || (
        <p className="text-muted-foreground leading-7">
          {props.value || props.placeholder}
        </p>
      )}
    </InlineEdit>
  )
)

InlineEditDescription.displayName = "InlineEditDescription"
