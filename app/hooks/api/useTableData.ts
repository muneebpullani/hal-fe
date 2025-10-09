import { useState, useRef, useEffect, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query'
import { TablesAPI, type TableRow, type CreateRowRequest, type UpdateRowRequest, type PatchRowRequest, type BulkCreateRequest, type BulkUpdateRequest, type BulkDeleteRequest, type QueryRequest, type QueryResponse } from '../../lib/api/tables'
import { queryKeys, invalidateQueries, optimisticUpdates } from '../../lib/api/query-config'
import { generateIdempotencyKey } from '../../lib/api/tables'
import { showErrorToast, showBulkErrors } from '../../lib/api/error-handling'

// Data Query Hooks - useTableData moved to useTables.ts for better memoization

export function useInfiniteTableData(tableId: string, baseQuery: QueryRequest = {}) {
  return useInfiniteQuery({
    queryKey: queryKeys.tableData.query(tableId, baseQuery),
    queryFn: ({ pageParam }) => {
      const query = { ...baseQuery }
      
      if (pageParam) {
        if (pageParam.cursor) {
          query.cursor = pageParam.cursor
        } else if (pageParam.offset !== undefined) {
          query.skip = pageParam.offset
        }
      }
      
      return TablesAPI.queryTable(tableId, query)
    },
    getNextPageParam: (lastPage) => {
      if (lastPage.has_more) {
        if (lastPage.next_cursor) {
          return { cursor: lastPage.next_cursor }
        } else {
          const currentOffset = baseQuery.skip || 0
          const limit = baseQuery.limit || 50
          return { offset: currentOffset + limit }
        }
      }
      return undefined
    },
    enabled: !!tableId,
    staleTime: 2 * 60 * 1000,
  })
}

export function useTableRow(tableId: string, rowId: string) {
  return useQuery({
    queryKey: queryKeys.tableData.row(tableId, rowId),
    queryFn: () => TablesAPI.getRow(tableId, rowId),
    enabled: !!tableId && !!rowId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

// Row Mutation Hooks
export function useCreateRow(tableId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: CreateRowRequest) => TablesAPI.createRow(tableId, data),
    onMutate: async (newRowData) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tableData.all(tableId) })
      
      // Optimistically add the new row
      const optimisticRow: TableRow = {
        row_id: `temp_${Date.now()}`, // Temporary ID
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
      // Rollback optimistic update
      if (context?.optimisticRow) {
        optimisticUpdates.removeRow(tableId, context.optimisticRow.row_id)
      }
      
      showErrorToast(error, 'Failed to create row')
    },
    onSuccess: (newRow) => {
      // Replace optimistic row with real row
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
      // Invalidate to ensure consistency
      invalidateQueries.tableData(tableId)
    }
  })
}

export function useUpdateRow(tableId: string, rowId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ data, expectedVersion }: { data: UpdateRowRequest; expectedVersion?: number }) =>
      TablesAPI.updateRow(tableId, rowId, data, expectedVersion),
    onMutate: async ({ data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tableData.all(tableId) })
      
      // Optimistically update
      optimisticUpdates.updateRow(tableId, rowId, data.data)
      
      return { previousData: queryClient.getQueriesData({ queryKey: queryKeys.tableData.all(tableId) }) }
    },
    onError: (error, variables, context) => {
      // Rollback optimistic update
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      
      showErrorToast(error, 'Failed to update row')
    },
    onSuccess: (updatedRow) => {
      // Update cache with server response
      queryClient.setQueryData(queryKeys.tableData.row(tableId, rowId), updatedRow)
    },
    onSettled: () => {
      // Invalidate to ensure consistency
      invalidateQueries.tableData(tableId)
    }
  })
}

export function usePatchRow(tableId: string, rowId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ data, expectedVersion }: { data: PatchRowRequest; expectedVersion?: number }) =>
      TablesAPI.patchRow(tableId, rowId, data, expectedVersion),
    onMutate: async ({ data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tableData.all(tableId) })
      
      // Optimistically update
      optimisticUpdates.updateRow(tableId, rowId, data.data)
      
      return { previousData: queryClient.getQueriesData({ queryKey: queryKeys.tableData.all(tableId) }) }
    },
    onError: (error, variables, context) => {
      // Rollback optimistic update
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      
      showErrorToast(error, 'Failed to update row')
    },
    onSuccess: (updatedRow) => {
      // Update cache with server response
      queryClient.setQueryData(queryKeys.tableData.row(tableId, rowId), updatedRow)
    },
    onSettled: () => {
      // Invalidate to ensure consistency
      invalidateQueries.tableData(tableId)
    }
  })
}

export function useDeleteRow(tableId: string, rowId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: () => TablesAPI.deleteRow(tableId, rowId),
    onMutate: async () => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tableData.all(tableId) })
      
      // Optimistically remove
      optimisticUpdates.removeRow(tableId, rowId)
      
      return { previousData: queryClient.getQueriesData({ queryKey: queryKeys.tableData.all(tableId) }) }
    },
    onError: (error, variables, context) => {
      // Rollback optimistic update
      if (context?.previousData) {
        context.previousData.forEach(([queryKey, data]) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      
      showErrorToast(error, 'Failed to delete row')
    },
    onSettled: () => {
      // Invalidate to ensure consistency
      invalidateQueries.tableData(tableId)
    }
  })
}

// Bulk Operation Hooks
export function useBulkCreateRows(tableId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ data, idempotencyKey }: { data: BulkCreateRequest; idempotencyKey?: string }) =>
      TablesAPI.bulkCreateRows(tableId, data, idempotencyKey),
    onSuccess: (result) => {
      if (result.error_count > 0) {
        showBulkErrors(result.errors, 'Bulk create')
      }
      
      // Invalidate data queries to refetch with new rows
      invalidateQueries.tableData(tableId)
    },
    onError: (error) => {
      showErrorToast(error, 'Failed to create rows')
    }
  })
}

export function useBulkUpdateRows(tableId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ data, idempotencyKey }: { data: BulkUpdateRequest; idempotencyKey?: string }) =>
      TablesAPI.bulkUpdateRows(tableId, data, idempotencyKey),
    onSuccess: (result) => {
      if (result.error_count > 0) {
        showBulkErrors(result.errors, 'Bulk update')
      }
      
      // Invalidate data queries to refetch with updated rows
      invalidateQueries.tableData(tableId)
    },
    onError: (error) => {
      showErrorToast(error, 'Failed to update rows')
    }
  })
}

export function useBulkDeleteRows(tableId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ data, idempotencyKey }: { data: BulkDeleteRequest; idempotencyKey?: string }) =>
      TablesAPI.bulkDeleteRows(tableId, data, idempotencyKey),
    onSuccess: (result) => {
      if (result.error_count > 0) {
        showBulkErrors(result.errors, 'Bulk delete')
      }
      
      // Invalidate data queries to refetch without deleted rows
      invalidateQueries.tableData(tableId)
    },
    onError: (error) => {
      showErrorToast(error, 'Failed to delete rows')
    }
  })
}

// Debounced Row Update Hook
export function useDebouncedRowUpdate(tableId: string, rowId: string, delay = 500) {
  const patchRow = usePatchRow(tableId, rowId)
  const [pendingUpdate, setPendingUpdate] = useState<PatchRowRequest | null>(null)
  const timeoutRef = useRef<NodeJS.Timeout | null>(null)
  
  const debouncedUpdate = useCallback((data: PatchRowRequest) => {
    setPendingUpdate(data)
    
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current)
    }
    
    timeoutRef.current = setTimeout(() => {
      if (pendingUpdate) {
        patchRow.mutate({ data: pendingUpdate })
        setPendingUpdate(null)
      }
    }, delay)
  }, [patchRow, pendingUpdate, delay])
  
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current)
      }
    }
  }, [])
  
  return {
    ...patchRow,
    debouncedUpdate,
    isPending: patchRow.isPending || !!pendingUpdate
  }
}

