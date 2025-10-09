/**
 * Rate Limit Status Component
 * 
 * Displays current rate limit status and provides user feedback
 */

import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Progress } from '../ui/progress'
import { AlertCircle, Clock, Zap, CheckCircle } from 'lucide-react'
import { rateLimitTracker } from '../../lib/api/rate-limiting'

interface RateLimitStatusProps {
  endpoint?: string
  showDetails?: boolean
  compact?: boolean
}

export function RateLimitStatus({ 
  endpoint, 
  showDetails = false, 
  compact = false 
}: RateLimitStatusProps) {
  const [status, setStatus] = useState(rateLimitTracker.getStatus(endpoint || 'global'))
  const [timeUntilReset, setTimeUntilReset] = useState(0)

  useEffect(() => {
    const updateStatus = () => {
      const newStatus = rateLimitTracker.getStatus(endpoint || 'global')
      setStatus(newStatus)
      
      if (newStatus) {
        const timeUntil = rateLimitTracker.getTimeUntilReset(endpoint || 'global')
        setTimeUntilReset(timeUntil)
      }
    }

    updateStatus()
    const interval = setInterval(updateStatus, 1000)
    
    return () => clearInterval(interval)
  }, [endpoint])

  if (!status) {
    return null
  }

  const { limit, remaining, reset } = status
  const usagePercent = ((limit - remaining) / limit) * 100
  const isNearLimit = remaining / limit <= 0.1
  const isAtLimit = remaining === 0

  const formatTime = (ms: number): string => {
    const seconds = Math.floor(ms / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    
    if (hours > 0) {
      return `${hours}h ${minutes % 60}m`
    } else if (minutes > 0) {
      return `${minutes}m ${seconds % 60}s`
    } else {
      return `${seconds}s`
    }
  }

  const getStatusColor = (): string => {
    if (isAtLimit) return 'destructive'
    if (isNearLimit) return 'warning'
    return 'success'
  }

  const getStatusIcon = () => {
    if (isAtLimit) return <AlertCircle className="h-4 w-4" />
    if (isNearLimit) return <Clock className="h-4 w-4" />
    return <CheckCircle className="h-4 w-4" />
  }

  if (compact) {
    return (
      <div className="flex items-center gap-2 text-sm">
        {getStatusIcon()}
        <span className="text-muted-foreground">
          {remaining}/{limit} requests
        </span>
        {timeUntilReset > 0 && (
          <span className="text-muted-foreground">
            resets in {formatTime(timeUntilReset)}
          </span>
        )}
      </div>
    )
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <CardTitle className="text-sm">Rate Limit Status</CardTitle>
          </div>
          <Badge variant={getStatusColor()}>
            {isAtLimit ? 'At Limit' : isNearLimit ? 'Near Limit' : 'Healthy'}
          </Badge>
        </div>
        {endpoint && (
          <CardDescription className="text-xs">
            Endpoint: {endpoint}
          </CardDescription>
        )}
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Requests Used</span>
            <span>{limit - remaining}/{limit}</span>
          </div>
          <Progress 
            value={usagePercent} 
            className="h-2"
            // @ts-ignore - Progress component should support className
          />
        </div>

        {showDetails && (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Remaining:</span>
              <span>{remaining}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Limit:</span>
              <span>{limit}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Reset Time:</span>
              <span>{new Date(reset * 1000).toLocaleTimeString()}</span>
            </div>
            {timeUntilReset > 0 && (
              <div className="flex justify-between">
                <span className="text-muted-foreground">Time Until Reset:</span>
                <span>{formatTime(timeUntilReset)}</span>
              </div>
            )}
          </div>
        )}

        {isAtLimit && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 rounded-md">
            <AlertCircle className="h-4 w-4 text-destructive" />
            <div className="text-sm">
              <p className="font-medium text-destructive">Rate limit exceeded</p>
              <p className="text-muted-foreground">
                Please wait {formatTime(timeUntilReset)} before making more requests.
              </p>
            </div>
          </div>
        )}

        {isNearLimit && !isAtLimit && (
          <div className="flex items-center gap-2 p-3 bg-warning/10 rounded-md">
            <Clock className="h-4 w-4 text-warning" />
            <div className="text-sm">
              <p className="font-medium text-warning">Approaching rate limit</p>
              <p className="text-muted-foreground">
                Consider slowing down your requests.
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

/**
 * Compact rate limit indicator for headers/toolbars
 */
export function RateLimitIndicator({ endpoint }: { endpoint?: string }) {
  const [status, setStatus] = useState(rateLimitTracker.getStatus(endpoint || 'global'))

  useEffect(() => {
    const updateStatus = () => {
      setStatus(rateLimitTracker.getStatus(endpoint || 'global'))
    }

    updateStatus()
    const interval = setInterval(updateStatus, 5000) // Update every 5 seconds
    
    return () => clearInterval(interval)
  }, [endpoint])

  if (!status) return null

  const { limit, remaining } = status
  const isNearLimit = remaining / limit <= 0.1
  const isAtLimit = remaining === 0

  if (isAtLimit) {
    return (
      <div className="flex items-center gap-1 text-destructive">
        <AlertCircle className="h-3 w-3" />
        <span className="text-xs">Rate Limited</span>
      </div>
    )
  }

  if (isNearLimit) {
    return (
      <div className="flex items-center gap-1 text-warning">
        <Clock className="h-3 w-3" />
        <span className="text-xs">{remaining}/{limit}</span>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-1 text-muted-foreground">
      <Zap className="h-3 w-3" />
      <span className="text-xs">{remaining}/{limit}</span>
    </div>
  )
}
