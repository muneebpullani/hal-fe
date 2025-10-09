import { useState, useCallback, useRef } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { TablesAPI, type BulkCreateRequest, type BulkUpdateRequest, type BulkDeleteRequest } from '../../lib/api/tables'
import { queryKeys, invalidateQueries } from '../../lib/api/query-config'
import { generateIdempotencyKey } from '../../lib/api/tables'
import { showErrorToast, showBulkErrors } from '../../lib/api/error-handling'
import { toast } from 'sonner'

// Progress tracking interface
export interface BulkOperationProgress {
  totalRows: number
  processedRows: number
  successfulRows: number
  failedRows: number
  currentChunk: number
  totalChunks: number
  isComplete: boolean
  errors: Array<{
    rowIndex: number
    rowId: string | null
    error_code: string
    error_message: string
    field_errors?: Record<string, string>
    data?: any
  }>
}

// Bulk operation configuration
export interface BulkOperationConfig {
  chunkSize?: number
  maxRetries?: number
  retryDelay?: number
  onProgress?: (progress: BulkOperationProgress) => void
  onComplete?: (result: BulkOperationResult) => void
  onError?: (error: Error) => void
}

// Bulk operation result
export interface BulkOperationResult {
  totalRows: number
  successfulRows: number
  failedRows: number
  errors: BulkOperationProgress['errors']
  duration: number
  chunksProcessed: number
}

// Enhanced bulk operations hook
export function useEnhancedBulkOperations(tableId: string) {
  const queryClient = useQueryClient()
  const [progress, setProgress] = useState<BulkOperationProgress | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const abortControllerRef = useRef<AbortController | null>(null)
  
  // Individual mutation hooks for each operation
  const createMutation = useMutation({
    mutationFn: ({ data, idempotencyKey }: { data: BulkCreateRequest; idempotencyKey: string }) =>
      TablesAPI.bulkCreateRows(tableId, data, idempotencyKey),
    onError: (error) => {
      showErrorToast(error, 'Bulk create failed')
    }
  })
  
  const updateMutation = useMutation({
    mutationFn: ({ data, idempotencyKey }: { data: BulkUpdateRequest; idempotencyKey: string }) =>
      TablesAPI.bulkUpdateRows(tableId, data, idempotencyKey),
    onError: (error) => {
      showErrorToast(error, 'Bulk update failed')
    }
  })
  
  const deleteMutation = useMutation({
    mutationFn: ({ data, idempotencyKey }: { data: BulkDeleteRequest; idempotencyKey: string }) =>
      TablesAPI.bulkDeleteRows(tableId, data, idempotencyKey),
    onError: (error) => {
      showErrorToast(error, 'Bulk delete failed')
    }
  })
  
  // Generic bulk operation processor
  const processBulkOperation = useCallback(async <T>(
    operation: 'create' | 'update' | 'delete',
    data: T[],
    config: BulkOperationConfig = {}
  ): Promise<BulkOperationResult> => {
    const {
      chunkSize = 100,
      maxRetries = 3,
      retryDelay = 1000,
      onProgress,
      onComplete,
      onError
    } = config
    
    const startTime = Date.now()
    const totalRows = data.length
    const totalChunks = Math.ceil(totalRows / chunkSize)
    
    // Initialize progress
    const initialProgress: BulkOperationProgress = {
      totalRows,
      processedRows: 0,
      successfulRows: 0,
      failedRows: 0,
      currentChunk: 0,
      totalChunks,
      isComplete: false,
      errors: []
    }
    
    setProgress(initialProgress)
    setIsRunning(true)
    
    // Create abort controller for cancellation
    abortControllerRef.current = new AbortController()
    
    try {
      const allErrors: BulkOperationProgress['errors'] = []
      let successfulRows = 0
      let failedRows = 0
      
      // Process each chunk
      for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
        // Check for cancellation
        if (abortControllerRef.current?.signal.aborted) {
          throw new Error('Operation cancelled')
        }
        
        const startIndex = chunkIndex * chunkSize
        const endIndex = Math.min(startIndex + chunkSize, totalRows)
        const chunk = data.slice(startIndex, endIndex)
        
        // Update progress
        const currentProgress: BulkOperationProgress = {
          ...initialProgress,
          currentChunk: chunkIndex + 1,
          processedRows: endIndex,
          successfulRows,
          failedRows,
          errors: allErrors
        }
        
        setProgress(currentProgress)
        onProgress?.(currentProgress)
        
        // Process chunk with retries
        let chunkResult = null
        let retryCount = 0
        
        while (retryCount <= maxRetries) {
          try {
            const idempotencyKey = generateIdempotencyKey(`bulk_${operation}`, tableId)
            
            switch (operation) {
              case 'create':
                chunkResult = await createMutation.mutateAsync({ data: { rows: chunk }, idempotencyKey })
                break
              case 'update':
                chunkResult = await updateMutation.mutateAsync({ data: { updates: chunk }, idempotencyKey })
                break
              case 'delete':
                chunkResult = await deleteMutation.mutateAsync({ data: { row_ids: chunk }, idempotencyKey })
                break
            }
            
            break // Success, exit retry loop
          } catch (error) {
            retryCount++
            if (retryCount > maxRetries) {
              throw error
            }
            
            // Wait before retry
            await new Promise(resolve => setTimeout(resolve, retryDelay * retryCount))
          }
        }
        
        if (chunkResult) {
          successfulRows += chunkResult.success_count
          failedRows += chunkResult.error_count
          
          if (chunkResult.errors) {
            // Adjust row indices to be global
            const adjustedErrors = chunkResult.errors.map(error => ({
              ...error,
              row_index: startIndex + error.row_index
            }))
            allErrors.push(...adjustedErrors)
          }
        }
      }
      
      // Final progress update
      const finalProgress: BulkOperationProgress = {
        ...initialProgress,
        processedRows: totalRows,
        successfulRows,
        failedRows,
        isComplete: true,
        errors: allErrors
      }
      
      setProgress(finalProgress)
      
      const result: BulkOperationResult = {
        totalRows,
        successfulRows,
        failedRows,
        errors: allErrors,
        duration: Date.now() - startTime,
        chunksProcessed: totalChunks
      }
      
      onComplete?.(result)
      
      // Show completion toast
      if (failedRows > 0) {
        toast.warning(`Bulk operation completed with ${failedRows} errors`, {
          description: `${successfulRows} rows processed successfully`
        })
      } else {
        toast.success(`Bulk operation completed successfully`, {
          description: `${successfulRows} rows processed`
        })
      }
      
      return result
      
    } catch (error) {
      const errorResult: BulkOperationResult = {
        totalRows,
        successfulRows: progress?.successfulRows || 0,
        failedRows: progress?.failedRows || 0,
        errors: progress?.errors || [],
        duration: Date.now() - startTime,
        chunksProcessed: progress?.currentChunk || 0
      }
      
      onError?.(error as Error)
      throw error
    } finally {
      setIsRunning(false)
      setProgress(null)
      abortControllerRef.current = null
    }
  }, [tableId, createMutation, updateMutation, deleteMutation])
  
  // Specific bulk operation functions
  const bulkCreate = useCallback(async (
    rows: Array<{ data: Record<string, any> }>,
    config?: BulkOperationConfig
  ) => {
    const result = await processBulkOperation('create', rows, config)
    
    // Invalidate queries to refresh data
    invalidateQueries.tableData(tableId)
    
    return result
  }, [processBulkOperation, tableId])
  
  const bulkUpdate = useCallback(async (
    updates: Array<{ rowId: string; data: Record<string, any> }>,
    config?: BulkOperationConfig
  ) => {
    const result = await processBulkOperation('update', updates, config)
    
    // Invalidate queries to refresh data
    invalidateQueries.tableData(tableId)
    
    return result
  }, [processBulkOperation, tableId])
  
  const bulkDelete = useCallback(async (
    rowIds: string[],
    config?: BulkOperationConfig
  ) => {
    const result = await processBulkOperation('delete', rowIds, config)
    
    // Invalidate queries to refresh data
    invalidateQueries.tableData(tableId)
    
    return result
  }, [processBulkOperation, tableId])
  
  // Cancel operation
  const cancelOperation = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      setIsRunning(false)
      setProgress(null)
      toast.info('Bulk operation cancelled')
    }
  }, [])
  
  // Clear progress
  const clearProgress = useCallback(() => {
    setProgress(null)
  }, [])
  
  return {
    // Operations
    bulkCreate,
    bulkUpdate,
    bulkDelete,
    cancelOperation,
    clearProgress,
    
    // State
    progress,
    isRunning,
    
    // Individual mutation states
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
    
    // Error states
    createError: createMutation.error,
    updateError: updateMutation.error,
    deleteError: deleteMutation.error
  }
}

// Progress tracking component hook
export function useBulkOperationProgress() {
  const [progress, setProgress] = useState<BulkOperationProgress | null>(null)
  
  const updateProgress = useCallback((newProgress: BulkOperationProgress) => {
    setProgress(newProgress)
  }, [])
  
  const clearProgress = useCallback(() => {
    setProgress(null)
  }, [])
  
  const getProgressPercentage = useCallback(() => {
    if (!progress) return 0
    return Math.round((progress.processedRows / progress.totalRows) * 100)
  }, [progress])
  
  const getSuccessRate = useCallback(() => {
    if (!progress || progress.processedRows === 0) return 0
    return Math.round((progress.successfulRows / progress.processedRows) * 100)
  }, [progress])
  
  return {
    progress,
    updateProgress,
    clearProgress,
    getProgressPercentage,
    getSuccessRate,
    isComplete: progress?.isComplete || false,
    hasErrors: (progress?.errors.length || 0) > 0
  }
}

// Batch processing utilities
export function createBatches<T>(items: T[], batchSize: number): T[][] {
  const batches: T[][] = []
  for (let i = 0; i < items.length; i += batchSize) {
    batches.push(items.slice(i, i + batchSize))
  }
  return batches
}

export function estimateProcessingTime(totalRows: number, chunkSize: number = 100): number {
  // Rough estimate: 100ms per chunk + 50ms per row
  const totalChunks = Math.ceil(totalRows / chunkSize)
  return (totalChunks * 100) + (totalRows * 50)
}

export function getOptimalChunkSize(totalRows: number): number {
  if (totalRows <= 100) return 50
  if (totalRows <= 1000) return 100
  if (totalRows <= 10000) return 500
  return 1000
}
