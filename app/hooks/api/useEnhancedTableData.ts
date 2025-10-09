import { useState, useCallback, useMemo, useRef, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query'
import { 
  TablesAPI, 
  type TableRow, 
  type CreateRowRequest, 
  type UpdateRowRequest, 
  type PatchRowRequest, 
  type BulkCreateRequest, 
  type BulkUpdateRequest, 
  type BulkDeleteRequest, 
  type QueryRequest, 
  type QueryResponse 
} from '../../lib/api/tables'
import { queryKeys, invalidateQueries, optimisticUpdates } from '../../lib/api/query-config'
import { generateIdempotencyKey } from '../../lib/api/tables'
import { showErrorToast, showBulkErrors } from '../../lib/api/error-handling'
import type { SortingState, ColumnFiltersState, VisibilityState } from '@tanstack/react-table'

// Enhanced query parameters interface
export interface EnhancedQueryParams extends QueryRequest {
  // TanStack Table integration
  sorting?: SortingState
  columnFilters?: ColumnFiltersState
  columnVisibility?: VisibilityState
  
  // Pagination
  pageSize?: number
  pageIndex?: number
  
  // Performance
  enableCursorPagination?: boolean
  cursorThreshold?: number // Switch to cursor when row count exceeds this
}

// Query result with enhanced metadata
export interface EnhancedQueryResult extends QueryResponse {
  // TanStack Table metadata
  sorting: SortingState
  columnFilters: ColumnFiltersState
  columnVisibility: VisibilityState
  
  // Pagination metadata
  pageSize: number
  pageIndex: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
  
  // Performance metadata
  usingCursorPagination: boolean
  estimatedRowCount?: number
}

// Enhanced data query hook with TanStack Table integration
export function useEnhancedTableData(
  tableId: string, 
  initialParams: EnhancedQueryParams = {}
) {
  const [sorting, setSorting] = useState<SortingState>(initialParams.sorting || [])
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>(initialParams.columnFilters || [])
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(initialParams.columnVisibility || {})
  const [pageSize, setPageSize] = useState(initialParams.pageSize || 50)
  const [pageIndex, setPageIndex] = useState(initialParams.pageIndex || 0)
  
  // Convert TanStack Table state to API query parameters
  const queryParams = useMemo((): QueryRequest => {
    const params: QueryRequest = {
      limit: pageSize,
      skip: pageIndex * pageSize,
      fields: [], // Will be populated based on visible columns
      exclude_meta: true
    }
    
    // Convert sorting
    if (sorting.length > 0) {
      params.sort = sorting.reduce((acc, sort) => {
        acc[sort.id] = sort.desc ? 'desc' : 'asc'
        return acc
      }, {} as Record<string, 'asc' | 'desc'>)
    }
    
    // Convert filters
    if (columnFilters.length > 0) {
      params.conditions = columnFilters.map(filter => ({
        field: filter.id,
        operator: 'contains' as const, // Default operator, can be enhanced
        value: filter.value
      }))
    }
    
    return params
  }, [sorting, columnFilters, pageSize, pageIndex])
  
  // Determine if we should use cursor pagination
  const shouldUseCursor = useMemo(() => {
    return initialParams.enableCursorPagination && 
           (initialParams.cursorThreshold ? pageIndex * pageSize >= initialParams.cursorThreshold : false)
  }, [initialParams.enableCursorPagination, initialParams.cursorThreshold, pageIndex, pageSize])
  
  // Regular query for small datasets
  const regularQuery = useQuery({
    queryKey: queryKeys.tableData.query(tableId, queryParams),
    queryFn: () => TablesAPI.queryTable(tableId, queryParams),
    enabled: !!tableId && !shouldUseCursor,
    staleTime: 2 * 60 * 1000,
  })
  
  // Infinite query for large datasets with cursor pagination
  const infiniteQuery = useInfiniteQuery({
    queryKey: queryKeys.tableData.query(tableId, { ...queryParams, cursor: true }),
    queryFn: ({ pageParam }) => {
      const params = { ...queryParams }
      if (pageParam?.cursor) {
        params.cursor = pageParam.cursor
        delete params.skip // Cursor takes precedence
      } else if (pageParam?.offset !== undefined) {
        params.skip = pageParam.offset
      }
      return TablesAPI.queryTable(tableId, params)
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.has_more) {
        if (lastPage.next_cursor) {
          return { cursor: lastPage.next_cursor }
        } else {
          const currentOffset = pageIndex * pageSize
          return { offset: currentOffset + pageSize }
        }
      }
      return undefined
    },
    enabled: !!tableId && shouldUseCursor,
    staleTime: 2 * 60 * 1000,
  })
  
  // Combine results
  const data = shouldUseCursor ? infiniteQuery.data : regularQuery.data
  const isLoading = shouldUseCursor ? infiniteQuery.isLoading : regularQuery.isLoading
  const error = shouldUseCursor ? infiniteQuery.error : regularQuery.error
  
  // Enhanced result with TanStack Table metadata
  const enhancedResult: EnhancedQueryResult | undefined = useMemo(() => {
    if (!data) return undefined
    
    const totalPages = Math.ceil(data.total / pageSize)
    
    return {
      ...data,
      sorting,
      columnFilters,
      columnVisibility,
      pageSize,
      pageIndex,
      totalPages,
      hasNextPage: pageIndex < totalPages - 1,
      hasPreviousPage: pageIndex > 0,
      usingCursorPagination: shouldUseCursor,
      estimatedRowCount: data.total
    }
  }, [data, sorting, columnFilters, columnVisibility, pageSize, pageIndex, shouldUseCursor])
  
  // Pagination controls
  const goToPage = useCallback((newPageIndex: number) => {
    setPageIndex(newPageIndex)
  }, [])
  
  const nextPage = useCallback(() => {
    if (shouldUseCursor) {
      infiniteQuery.fetchNextPage()
    } else {
      setPageIndex(prev => prev + 1)
    }
  }, [shouldUseCursor, infiniteQuery])
  
  const previousPage = useCallback(() => {
    if (!shouldUseCursor) {
      setPageIndex(prev => Math.max(0, prev - 1))
    }
  }, [shouldUseCursor])
  
  const setPageSize = useCallback((newPageSize: number) => {
    setPageSize(newPageSize)
    setPageIndex(0) // Reset to first page
  }, [])
  
  return {
    // Data
    data: enhancedResult,
    rows: enhancedResult?.rows || [],
    total: enhancedResult?.total || 0,
    
    // Loading states
    isLoading,
    isFetching: shouldUseCursor ? infiniteQuery.isFetching : regularQuery.isFetching,
    isFetchingNextPage: infiniteQuery.isFetchingNextPage,
    
    // Error handling
    error,
    
    // TanStack Table state
    sorting,
    setSorting,
    columnFilters,
    setColumnFilters,
    columnVisibility,
    setColumnVisibility,
    
    // Pagination
    pageSize,
    setPageSize,
    pageIndex,
    totalPages: enhancedResult?.totalPages || 0,
    hasNextPage: enhancedResult?.hasNextPage || false,
    hasPreviousPage: enhancedResult?.hasPreviousPage || false,
    
    // Pagination controls
    goToPage,
    nextPage,
    previousPage,
    
    // Performance
    usingCursorPagination: shouldUseCursor,
    
    // Manual refresh
    refetch: shouldUseCursor ? infiniteQuery.refetch : regularQuery.refetch
  }
}

// Enhanced row mutation hooks with better error handling
export function useEnhancedRowMutations(tableId: string) {
  const queryClient = useQueryClient()
  
  // Single row operations
  const createRow = useMutation({
    mutationFn: (data: CreateRowRequest) => TablesAPI.createRow(tableId, data),
    onMutate: async (newRowData) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tableData.all(tableId) })
      
      const optimisticRow: TableRow = {
        row_id: `temp_${Date.now()}`,
        data: newRowData.data,
        metadata: {
          tenant_id: '',
          table_id: tableId,
          user_id: '',
          created_at: Date.now(),
          updated_at: Date.now(),
          version: 1,
          is_deleted: false
        }
      }
      
      optimisticUpdates.addRow(tableId, optimisticRow)
      return { optimisticRow }
    },
    onError: (error, variables, context) => {
      if (context?.optimisticRow) {
        optimisticUpdates.removeRow(tableId, context.optimisticRow.row_id)
      }
      showErrorToast(error, 'Failed to create row')
    },
    onSuccess: (newRow) => {
      queryClient.setQueriesData(
        { queryKey: queryKeys.tableData.all(tableId) },
        (oldData: any) => {
          if (!oldData?.rows) return oldData
          return {
            ...oldData,
            rows: oldData.rows.map((row: any) => 
              row.row_id.startsWith('temp_') ? newRow : row
            )
          }
        }
      )
    },
    onSettled: () => {
      invalidateQueries.tableData(tableId)
    }
  })
  
  const updateRow = useMutation({
    mutationFn: ({ rowId, data, expectedVersion }: { 
      rowId: string; 
      data: UpdateRowRequest; 
      expectedVersion?: number 
    }) => TablesAPI.updateRow(tableId, rowId, data, expectedVersion),
    onMutate: async ({ rowId, data }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tableData.all(tableId) })
      optimisticUpdates.updateRow(tableId, rowId, data.data)
      return { previousData: queryClient.getQueriesData({ queryKey: queryKeys.tableData.all(tableId) }) }
    },
    onError: (error, variables, context) => {
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      showErrorToast(error, 'Failed to update row')
    },
    onSuccess: (updatedRow) => {
      queryClient.setQueryData(queryKeys.tableData.row(tableId, updatedRow.row_id), updatedRow)
    },
    onSettled: () => {
      invalidateQueries.tableData(tableId)
    }
  })
  
  const patchRow = useMutation({
    mutationFn: ({ rowId, data, expectedVersion }: { 
      rowId: string; 
      data: PatchRowRequest; 
      expectedVersion?: number 
    }) => TablesAPI.patchRow(tableId, rowId, data, expectedVersion),
    onMutate: async ({ rowId, data }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tableData.all(tableId) })
      optimisticUpdates.updateRow(tableId, rowId, data.data)
      return { previousData: queryClient.getQueriesData({ queryKey: queryKeys.tableData.all(tableId) }) }
    },
    onError: (error, variables, context) => {
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      showErrorToast(error, 'Failed to update row')
    },
    onSuccess: (updatedRow) => {
      queryClient.setQueryData(queryKeys.tableData.row(tableId, updatedRow.row_id), updatedRow)
    },
    onSettled: () => {
      invalidateQueries.tableData(tableId)
    }
  })
  
  const deleteRow = useMutation({
    mutationFn: (rowId: string) => TablesAPI.deleteRow(tableId, rowId),
    onMutate: async (rowId) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.tableData.all(tableId) })
      optimisticUpdates.removeRow(tableId, rowId)
      return { previousData: queryClient.getQueriesData({ queryKey: queryKeys.tableData.all(tableId) }) }
    },
    onError: (error, variables, context) => {
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      showErrorToast(error, 'Failed to delete row')
    },
    onSettled: () => {
      invalidateQueries.tableData(tableId)
    }
  })
  
  // Bulk operations with chunking
  const bulkCreateRows = useMutation({
    mutationFn: async ({ rows, chunkSize = 100 }: { 
      rows: CreateRowRequest[]; 
      chunkSize?: number 
    }) => {
      const results = []
      const errors = []
      
      // Process in chunks
      for (let i = 0; i < rows.length; i += chunkSize) {
        const chunk = rows.slice(i, i + chunkSize)
        const idempotencyKey = generateIdempotencyKey('bulk_create', tableId)
        
        try {
          const result = await TablesAPI.bulkCreateRows(tableId, { rows: chunk }, idempotencyKey)
          results.push(result)
          
          if (result.error_count > 0) {
            errors.push(...result.errors)
          }
        } catch (error) {
          errors.push({
            row_index: i,
            row_id: null,
            error_code: 'BULK_CREATE_ERROR',
            error_message: error.message,
            data: chunk
          })
        }
      }
      
      return { results, errors }
    },
    onSuccess: (result) => {
      if (result.errors.length > 0) {
        showBulkErrors(result.errors, 'Bulk create')
      }
      invalidateQueries.tableData(tableId)
    },
    onError: (error) => {
      showErrorToast(error, 'Failed to create rows')
    }
  })
  
  const bulkUpdateRows = useMutation({
    mutationFn: async ({ updates, chunkSize = 100 }: { 
      updates: Array<{ rowId: string; data: any }>; 
      chunkSize?: number 
    }) => {
      const results = []
      const errors = []
      
      // Process in chunks
      for (let i = 0; i < updates.length; i += chunkSize) {
        const chunk = updates.slice(i, i + chunkSize)
        const bulkUpdateData: BulkUpdateRequest = {
          updates: chunk.map(update => ({
            row_id: update.rowId,
            data: update.data
          }))
        }
        
        const idempotencyKey = generateIdempotencyKey('bulk_update', tableId)
        
        try {
          const result = await TablesAPI.bulkUpdateRows(tableId, bulkUpdateData, idempotencyKey)
          results.push(result)
          
          if (result.error_count > 0) {
            errors.push(...result.errors)
          }
        } catch (error) {
          errors.push({
            row_index: i,
            row_id: chunk[0]?.rowId || null,
            error_code: 'BULK_UPDATE_ERROR',
            error_message: error.message,
            data: chunk
          })
        }
      }
      
      return { results, errors }
    },
    onSuccess: (result) => {
      if (result.errors.length > 0) {
        showBulkErrors(result.errors, 'Bulk update')
      }
      invalidateQueries.tableData(tableId)
    },
    onError: (error) => {
      showErrorToast(error, 'Failed to update rows')
    }
  })
  
  const bulkDeleteRows = useMutation({
    mutationFn: async ({ rowIds, chunkSize = 100 }: { 
      rowIds: string[]; 
      chunkSize?: number 
    }) => {
      const results = []
      const errors = []
      
      // Process in chunks
      for (let i = 0; i < rowIds.length; i += chunkSize) {
        const chunk = rowIds.slice(i, i + chunkSize)
        const bulkDeleteData: BulkDeleteRequest = { row_ids: chunk }
        
        const idempotencyKey = generateIdempotencyKey('bulk_delete', tableId)
        
        try {
          const result = await TablesAPI.bulkDeleteRows(tableId, bulkDeleteData, idempotencyKey)
          results.push(result)
          
          if (result.error_count > 0) {
            errors.push(...result.errors)
          }
        } catch (error) {
          errors.push({
            row_index: i,
            row_id: chunk[0] || null,
            error_code: 'BULK_DELETE_ERROR',
            error_message: error.message,
            data: { row_ids: chunk }
          })
        }
      }
      
      return { results, errors }
    },
    onSuccess: (result) => {
      if (result.errors.length > 0) {
        showBulkErrors(result.errors, 'Bulk delete')
      }
      invalidateQueries.tableData(tableId)
    },
    onError: (error) => {
      showErrorToast(error, 'Failed to delete rows')
    }
  })
  
  return {
    // Single row operations
    createRow,
    updateRow,
    patchRow,
    deleteRow,
    
    // Bulk operations
    bulkCreateRows,
    bulkUpdateRows,
    bulkDeleteRows,
    
    // Loading states
    isCreating: createRow.isPending,
    isUpdating: updateRow.isPending,
    isPatching: patchRow.isPending,
    isDeleting: deleteRow.isPending,
    isBulkCreating: bulkCreateRows.isPending,
    isBulkUpdating: bulkUpdateRows.isPending,
    isBulkDeleting: bulkDeleteRows.isPending
  }
}

// Debounced cell update hook with better performance
export function useDebouncedCellUpdate(
  tableId: string, 
  rowId: string, 
  delay = 500
) {
  const { patchRow } = useEnhancedRowMutations(tableId)
  const [pendingUpdate, setPendingUpdate] = useState<PatchRowRequest | null>(null)
  const [lastUpdateTime, setLastUpdateTime] = useState<number>(0)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  const debouncedUpdate = useCallback((data: PatchRowRequest) => {
    setPendingUpdate(data)
    setLastUpdateTime(Date.now())
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current = setTimeout(() => {
      if (pendingUpdate) {
        patchRow.mutate({ 
          rowId, 
          data: pendingUpdate,
          expectedVersion: undefined // Will be handled by the mutation
        })
        setPendingUpdate(null)
      }
    }, delay)
  }, [patchRow, rowId, pendingUpdate, delay])
  
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])
  
  return {
    debouncedUpdate,
    isPending: patchRow.isPending || !!pendingUpdate,
    lastUpdateTime,
    pendingUpdate
  }
}

