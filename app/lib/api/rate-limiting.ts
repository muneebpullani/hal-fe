/**
 * Rate Limiting and Resiliency Utilities
 * 
 * Handles rate limit detection, exponential backoff, and retry logic
 */

export interface RateLimitInfo {
  limit: number
  remaining: number
  reset: number
  retryAfter?: number
}

export interface RetryConfig {
  maxRetries: number
  baseDelay: number
  maxDelay: number
  backoffMultiplier: number
  jitter: boolean
}

export const DEFAULT_RETRY_CONFIG: RetryConfig = {
  maxRetries: 3, // Increased from 2 to 3 for better resilience
  baseDelay: 1000, // 1 second
  maxDelay: 30000, // Increased from 10 seconds to 30 seconds
  backoffMultiplier: 2,
  jitter: true
}

/**
 * Extract rate limit information from response headers
 */
export function extractRateLimitInfo(headers: Record<string, string>): RateLimitInfo | null {
  const limit = headers['x-ratelimit-limit']
  const remaining = headers['x-ratelimit-remaining']
  const reset = headers['x-ratelimit-reset']
  const retryAfter = headers['retry-after']

  if (!limit || !remaining || !reset) {
    return null
  }

  return {
    limit: parseInt(limit, 10),
    remaining: parseInt(remaining, 10),
    reset: parseInt(reset, 10),
    retryAfter: retryAfter ? parseInt(retryAfter, 10) : undefined
  }
}

/**
 * Check if an error is rate limit related
 */
export function isRateLimitError(error: any): boolean {
  return (
    error?.status === 429 ||
    error?.response?.status === 429 ||
    error?.error_code === 'RATE_LIMIT_EXCEEDED' ||
    error?.response?.data?.error_code === 'RATE_LIMIT_EXCEEDED'
  )
}

/**
 * Calculate delay for exponential backoff with jitter
 */
export function calculateBackoffDelay(
  attempt: number,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): number {
  const { baseDelay, maxDelay, backoffMultiplier, jitter } = config
  
  // Calculate exponential backoff
  let delay = baseDelay * Math.pow(backoffMultiplier, attempt - 1)
  
  // Cap at max delay
  delay = Math.min(delay, maxDelay)
  
  // Add jitter to prevent thundering herd
  if (jitter) {
    delay = delay * (0.5 + Math.random() * 0.5)
  }
  
  return Math.floor(delay)
}

/**
 * Check if we should retry based on error type and attempt count
 */
export function shouldRetry(
  error: any,
  attempt: number,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): boolean {
  // Don't retry if we've exceeded max retries
  if (attempt > config.maxRetries) {
    return false
  }
  
  // Always retry rate limit errors
  if (isRateLimitError(error)) {
    return true
  }
  
  // Don't retry on specific backend errors that won't be fixed by retrying
  if (error?.message?.includes("'int' object has no attribute") ||
      error?.message?.includes("timestamp") ||
      error?.message?.includes("data type") ||
      error?.message?.includes("attribute error") ||
      error?.message?.includes("Failed to list tenant data sources")) {
    return false
  }
  
  // Retry on network errors (5xx, timeout, network failure)
  if (
    error?.status >= 500 ||
    error?.response?.status >= 500 ||
    error?.code === 'ECONNABORTED' ||
    error?.code === 'NETWORK_ERROR' ||
    error?.message?.includes('timeout')
  ) {
    return true
  }
  
  // Don't retry client errors (4xx except 429)
  if (
    error?.status >= 400 && error?.status < 500 ||
    error?.response?.status >= 400 && error?.response?.status < 500
  ) {
    return false
  }
  
  return false
}

/**
 * Get retry delay from error or calculate backoff
 */
export function getRetryDelay(
  error: any,
  attempt: number,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): number {
  // Use retry-after header if available
  if (isRateLimitError(error)) {
    const retryAfter = error?.response?.headers?.['retry-after']
    if (retryAfter) {
      return parseInt(retryAfter, 10) * 1000 // Convert to milliseconds
    }
  }
  
  // Calculate exponential backoff
  return calculateBackoffDelay(attempt, config)
}

/**
 * Create a retry wrapper for async functions
 */
export async function withRetry<T>(
  fn: () => Promise<T>,
  config: RetryConfig = DEFAULT_RETRY_CONFIG
): Promise<T> {
  let lastError: any
  let attempt = 1
  
  while (attempt <= config.maxRetries + 1) {
    try {
      return await fn()
    } catch (error) {
      lastError = error
      
      if (!shouldRetry(error, attempt, config)) {
        throw error
      }
      
      const delay = getRetryDelay(error, attempt, config)
      console.warn(`Retry attempt ${attempt}/${config.maxRetries} after ${delay}ms delay:`, error)
      
      await new Promise(resolve => setTimeout(resolve, delay))
      attempt++
    }
  }
  
  throw lastError
}

/**
 * Rate limit status tracker
 */
export class RateLimitTracker {
  private limits: Map<string, RateLimitInfo> = new Map()
  private lastUpdate: Map<string, number> = new Map()
  
  update(endpoint: string, info: RateLimitInfo) {
    this.limits.set(endpoint, info)
    this.lastUpdate.set(endpoint, Date.now())
  }
  
  getStatus(endpoint: string): RateLimitInfo | null {
    const info = this.limits.get(endpoint)
    if (!info) return null
    
    // Check if info is stale (older than 1 minute)
    const lastUpdate = this.lastUpdate.get(endpoint)
    if (lastUpdate && Date.now() - lastUpdate > 60000) {
      return null
    }
    
    return info
  }
  
  isNearLimit(endpoint: string, threshold: number = 0.1): boolean {
    const info = this.getStatus(endpoint)
    if (!info) return false
    
    return info.remaining / info.limit <= threshold
  }
  
  getTimeUntilReset(endpoint: string): number {
    const info = this.getStatus(endpoint)
    if (!info) return 0
    
    const now = Math.floor(Date.now() / 1000)
    return Math.max(0, info.reset - now) * 1000 // Convert to milliseconds
  }
  
  clear() {
    this.limits.clear()
    this.lastUpdate.clear()
  }
}

export const rateLimitTracker = new RateLimitTracker()
