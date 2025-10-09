/**
 * Background Refresh Hook
 * 
 * Provides automatic background refresh capabilities with intelligent
 * refresh intervals and conflict detection
 */

import { useEffect, useRef, useCallback } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { queryKeys } from '../../lib/api/query-config'
import { rateLimitTracker } from '../../lib/api/rate-limiting'

export interface BackgroundRefreshConfig {
  enabled: boolean
  interval: number // Base interval in milliseconds
  maxInterval: number // Maximum interval when rate limited
  minInterval: number // Minimum interval
  backoffMultiplier: number // Multiplier for rate limit backoff
  jitter: boolean // Add random jitter to prevent thundering herd
}

export const DEFAULT_BACKGROUND_REFRESH_CONFIG: BackgroundRefreshConfig = {
  enabled: true,
  interval: 120000, // 2 minutes (reduced frequency)
  maxInterval: 600000, // 10 minutes
  minInterval: 30000, // 30 seconds (increased minimum)
  backoffMultiplier: 2,
  jitter: true
}

export interface RefreshStatus {
  isRefreshing: boolean
  lastRefresh: number | null
  nextRefresh: number | null
  error: Error | null
  retryCount: number
}

/**
 * Hook for background refresh functionality
 */
export function useBackgroundRefresh(
  queryKey: string[],
  config: BackgroundRefreshConfig = DEFAULT_BACKGROUND_REFRESH_CONFIG
) {
  const queryClient = useQueryClient()
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const statusRef = useRef<RefreshStatus>({
    isRefreshing: false,
    lastRefresh: null,
    nextRefresh: null,
    error: null,
    retryCount: 0
  })

  const calculateNextRefresh = useCallback((endpoint?: string): number => {
    if (!config.enabled) return 0

    let interval = config.interval

    // Check if endpoint is rate limited
    if (endpoint) {
      const rateLimitInfo = rateLimitTracker.getStatus(endpoint)
      if (rateLimitInfo) {
        // Use rate limit reset time if available
        const timeUntilReset = rateLimitTracker.getTimeUntilReset(endpoint)
        if (timeUntilReset > 0) {
          interval = Math.min(timeUntilReset, config.maxInterval)
        } else if (rateLimitTracker.isNearLimit(endpoint, 0.1)) {
          // If near limit, increase interval
          interval = Math.min(interval * config.backoffMultiplier, config.maxInterval)
        }
      }
    }

    // Add jitter to prevent thundering herd
    if (config.jitter) {
      const jitterRange = interval * 0.1 // 10% jitter
      interval += (Math.random() - 0.5) * jitterRange
    }

    return Math.max(interval, config.minInterval)
  }, [config])

  const refresh = useCallback(async (): Promise<void> => {
    if (statusRef.current.isRefreshing) return

    statusRef.current.isRefreshing = true
    statusRef.current.error = null

    try {
      await queryClient.invalidateQueries({ queryKey })
      statusRef.current.lastRefresh = Date.now()
      statusRef.current.retryCount = 0
    } catch (error) {
      statusRef.current.error = error as Error
      statusRef.current.retryCount++
      
      // Exponential backoff on error
      const backoffDelay = Math.min(
        config.interval * Math.pow(config.backoffMultiplier, statusRef.current.retryCount),
        config.maxInterval
      )
      
      statusRef.current.nextRefresh = Date.now() + backoffDelay
    } finally {
      statusRef.current.isRefreshing = false
    }
  }, [queryClient, queryKey, config])

  const scheduleNextRefresh = useCallback((endpoint?: string): void => {
    if (intervalRef.current) {
      clearTimeout(intervalRef.current)
    }

    const delay = calculateNextRefresh(endpoint)
    if (delay > 0) {
      statusRef.current.nextRefresh = Date.now() + delay
      intervalRef.current = setTimeout(() => {
        refresh()
      }, delay)
    }
  }, [calculateNextRefresh, refresh])

  const start = useCallback((endpoint?: string): void => {
    if (!config.enabled) return
    
    scheduleNextRefresh(endpoint)
  }, [config.enabled, scheduleNextRefresh])

  const stop = useCallback((): void => {
    if (intervalRef.current) {
      clearTimeout(intervalRef.current)
      intervalRef.current = null
    }
    statusRef.current.nextRefresh = null
  }, [])

  const forceRefresh = useCallback((): Promise<void> => {
    stop()
    return refresh()
  }, [stop, refresh])

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stop()
    }
  }, [stop])

  return {
    start,
    stop,
    refresh: forceRefresh,
    status: statusRef.current,
    isActive: intervalRef.current !== null
  }
}

/**
 * Hook for table-specific background refresh
 */
export function useTableBackgroundRefresh(
  tableId: string,
  config: BackgroundRefreshConfig = DEFAULT_BACKGROUND_REFRESH_CONFIG
) {
  const schemaRefresh = useBackgroundRefresh(
    queryKeys.tables.schemas.detail(tableId),
    config
  )
  
  const dataRefresh = useBackgroundRefresh(
    queryKeys.tableData.all(tableId),
    { ...config, interval: config.interval * 2 } // Refresh data less frequently
  )

  const startAll = useCallback((endpoint?: string) => {
    schemaRefresh.start(endpoint)
    dataRefresh.start(endpoint)
  }, [schemaRefresh, dataRefresh])

  const stopAll = useCallback(() => {
    schemaRefresh.stop()
    dataRefresh.stop()
  }, [schemaRefresh, dataRefresh])

  const refreshAll = useCallback(async () => {
    await Promise.all([
      schemaRefresh.refresh(),
      dataRefresh.refresh()
    ])
  }, [schemaRefresh, dataRefresh])

  return {
    start: startAll,
    stop: stopAll,
    refresh: refreshAll,
    schema: schemaRefresh,
    data: dataRefresh,
    isActive: schemaRefresh.isActive || dataRefresh.isActive
  }
}

/**
 * Hook for global background refresh management
 */
export function useGlobalBackgroundRefresh() {
  const queryClient = useQueryClient()
  
  const refreshAllTables = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.tables.all() })
  }, [queryClient])

  const refreshAllData = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['tableData'] })
  }, [queryClient])

  const refreshAllSchemas = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: queryKeys.tables.all() })
  }, [queryClient])

  return {
    refreshAllTables,
    refreshAllData,
    refreshAllSchemas
  }
}
