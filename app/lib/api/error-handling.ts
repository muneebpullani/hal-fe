import { toast } from 'sonner'
import { extractRateLimitInfo, rateLimitTracker } from './rate-limiting'

export interface APIError {
  detail: string
  error_code: string
  field?: string
  timestamp?: number
  path?: string
  current_version?: number
  expected_version?: number
  retry_after?: number
  limit?: number
  remaining?: number
  reset_time?: number
}

export interface BulkRowError {
  row_index: number
  row_id: string | null
  error_code: string
  error_message: string
  field_errors?: Record<string, string>
  data?: Record<string, any>
}

export interface ImportError {
  row_index: number
  error_code: string
  error_message: string
  field_errors?: Record<string, string>
  data?: Record<string, any>
}

// Error code to user-friendly message mapping
const ERROR_MESSAGES: Record<string, string> = {
  // Authentication Errors
  UNAUTHORIZED: 'Please log in to continue',
  FORBIDDEN: 'You don\'t have permission to perform this action',
  TENANT_ID_MISSING: 'Organization access required',
  
  // Validation Errors
  VALIDATION_ERROR: 'Please check your input and try again',
  TABLE_NAME_CONFLICT: 'A table with this name already exists',
  FIELD_VALIDATION_ERROR: 'Invalid field value',
  SCHEMA_VERSION_CONFLICT: 'Table was modified by another user. Please refresh and try again.',
  
  // Resource Errors
  TABLE_NOT_FOUND: 'Table not found',
  ROW_NOT_FOUND: 'Row not found',
  DATA_SOURCE_NOT_FOUND: 'Data source not found',
  AGENT_NOT_FOUND: 'Agent not found',
  
  // Business Logic Errors
  QUOTA_EXCEEDED: 'You\'ve reached your organization\'s limit',
  TABLE_HAS_DATA: 'Cannot delete table with existing data',
  ACCESS_DENIED: 'Access denied',
  OPERATION_NOT_ALLOWED: 'This operation is not allowed',
  
  // System Errors
  INTERNAL_SERVER_ERROR: 'Something went wrong. Please try again.',
  SERVICE_UNAVAILABLE: 'Service temporarily unavailable',
  DATABASE_ERROR: 'Database error occurred',
  CACHE_ERROR: 'Cache error occurred',
  
  // Rate Limiting
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please slow down.',
  
  // Import Errors
  IMPORT_FILE_TOO_LARGE: 'File is too large. Maximum size is 50MB',
  IMPORT_INVALID_FORMAT: 'Invalid file format',
  IMPORT_PARSING_ERROR: 'Error parsing file',
  IMPORT_MAPPING_ERROR: 'Error mapping columns',
  
  // Field-specific errors
  FIELD_EXISTS: 'Field already exists',
  FIELD_NOT_FOUND: 'Field not found',
  INVALID_FIELD_TYPE: 'Invalid field type',
  REQUIRED_FIELD_MISSING: 'Required field is missing',
  INVALID_EMAIL_FORMAT: 'Invalid email format',
  INVALID_URL_FORMAT: 'Invalid URL format',
  INVALID_DATE_FORMAT: 'Invalid date format',
  NUMBER_OUT_OF_RANGE: 'Number is out of allowed range',
  TEXT_TOO_LONG: 'Text is too long',
  TEXT_TOO_SHORT: 'Text is too short',
  INVALID_SELECT_OPTION: 'Invalid option selected',
}

// Error severity levels
export enum ErrorSeverity {
  INFO = 'info',
  WARNING = 'warning',
  ERROR = 'error',
  CRITICAL = 'critical'
}

export interface ErrorInfo {
  message: string
  severity: ErrorSeverity
  code: string
  field?: string
  retryAfter?: number
  canRetry: boolean
}

export function normalizeAPIError(error: any): ErrorInfo {
  // Handle different error response formats
  let apiError: APIError
  
  if (error?.response?.data) {
    apiError = error.response.data
  } else if (error?.data) {
    apiError = error.data
  } else if (typeof error === 'object' && error.detail) {
    apiError = error
  } else {
    // Fallback for unexpected error formats
    return {
      message: 'An unexpected error occurred',
      severity: ErrorSeverity.ERROR,
      code: 'UNKNOWN_ERROR',
      canRetry: true
    }
  }

  // Extract rate limit info if available
  if (error?.response?.headers) {
    const rateLimitInfo = extractRateLimitInfo(error.response.headers as Record<string, string>)
    if (rateLimitInfo) {
      rateLimitTracker.update(error.config?.url || 'unknown', rateLimitInfo)
    }
  }

  const message = ERROR_MESSAGES[apiError.error_code] || apiError.detail || 'An error occurred'
  
  // Determine severity based on error code
  let severity = ErrorSeverity.ERROR
  let canRetry = true
  
  if (apiError.error_code === 'RATE_LIMIT_EXCEEDED') {
    severity = ErrorSeverity.WARNING
    canRetry = true
  } else if (apiError.error_code === 'SCHEMA_VERSION_CONFLICT') {
    severity = ErrorSeverity.WARNING
    canRetry = true
  } else if (apiError.error_code === 'VALIDATION_ERROR' || apiError.error_code?.includes('VALIDATION')) {
    severity = ErrorSeverity.WARNING
    canRetry = false
  } else if (apiError.error_code === 'UNAUTHORIZED' || apiError.error_code === 'FORBIDDEN') {
    severity = ErrorSeverity.CRITICAL
    canRetry = false
  } else if (apiError.error_code?.includes('NOT_FOUND')) {
    severity = ErrorSeverity.ERROR
    canRetry = false
  }

  return {
    message,
    severity,
    code: apiError.error_code,
    field: apiError.field,
    retryAfter: apiError.retry_after,
    canRetry
  }
}

export function showErrorToast(error: any, context?: string): void {
  const errorInfo = normalizeAPIError(error)
  
  const title = context ? `${context}: ${errorInfo.message}` : errorInfo.message
  
  switch (errorInfo.severity) {
    case ErrorSeverity.INFO:
      toast.info(title)
      break
    case ErrorSeverity.WARNING:
      toast.warning(title)
      break
    case ErrorSeverity.ERROR:
      toast.error(title)
      break
    case ErrorSeverity.CRITICAL:
      toast.error(title, {
        duration: 10000, // Show longer for critical errors
        action: errorInfo.canRetry ? {
          label: 'Retry',
          onClick: () => window.location.reload()
        } : undefined
      })
      break
  }
}

export function showBulkErrors(errors: BulkRowError[], context?: string): void {
  if (errors.length === 0) return
  
  const errorCount = errors.length
  const title = context ? `${context}: ${errorCount} errors occurred` : `${errorCount} errors occurred`
  
  // Group errors by type for better UX
  const errorGroups = errors.reduce((groups, error) => {
    const key = error.error_code
    if (!groups[key]) {
      groups[key] = []
    }
    groups[key].push(error)
    return groups
  }, {} as Record<string, BulkRowError[]>)
  
  const errorSummary = Object.entries(errorGroups)
    .map(([code, groupErrors]) => {
      const message = ERROR_MESSAGES[code] || code
      return `${groupErrors.length} × ${message}`
    })
    .join(', ')
  
  toast.error(title, {
    description: errorSummary,
    duration: 8000,
    action: {
      label: 'View Details',
      onClick: () => {
        // TODO: Open error details modal
        console.log('Bulk errors:', errors)
      }
    }
  })
}

export function showImportErrors(errors: ImportError[], context?: string): void {
  if (errors.length === 0) return
  
  const errorCount = errors.length
  const title = context ? `${context}: ${errorCount} import errors` : `${errorCount} import errors`
  
  // Show first few errors as summary
  const firstErrors = errors.slice(0, 3)
  const errorSummary = firstErrors
    .map(error => `Row ${error.row_index + 1}: ${error.error_message}`)
    .join('; ')
  
  const description = errors.length > 3 
    ? `${errorSummary}... and ${errors.length - 3} more`
    : errorSummary
  
  toast.error(title, {
    description,
    duration: 10000,
    action: {
      label: 'Download Errors',
      onClick: () => {
        // TODO: Generate and download CSV of errors
        console.log('Import errors:', errors)
      }
    }
  })
}

export function getFieldError(fieldErrors: Record<string, string>, fieldName: string): string | null {
  return fieldErrors[fieldName] || null
}

export function hasRetryableError(error: any): boolean {
  const errorInfo = normalizeAPIError(error)
  return errorInfo.canRetry && errorInfo.severity !== ErrorSeverity.CRITICAL
}

export function getRetryDelay(error: any): number {
  const errorInfo = normalizeAPIError(error)
  return errorInfo.retryAfter || 1000 // Default 1 second
}

// Rate limiting helpers
export function isRateLimited(error: any): boolean {
  const errorInfo = normalizeAPIError(error)
  return errorInfo.code === 'RATE_LIMIT_EXCEEDED'
}

export function getRateLimitInfo(error: any): {
  retryAfter: number
  limit?: number
  remaining?: number
  resetTime?: number
} | null {
  if (!isRateLimited(error)) return null
  
  const apiError = error?.response?.data || error?.data || error
  return {
    retryAfter: apiError.retry_after || 60,
    limit: apiError.limit,
    remaining: apiError.remaining,
    resetTime: apiError.reset_time
  }
}
