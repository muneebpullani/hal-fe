import { QueryClient } from '@tanstack/react-query'
import { isRateLimitError, getRetryDelay } from './rate-limiting'
import { normalizeAPIError } from './error-handling'

// React Query configuration with performance optimizations
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes (formerly cacheTime)
      refetchOnWindowFocus: false, // Disable automatic refetch on focus for better UX
      refetchOnReconnect: true,
      refetchOnMount: true, // Always refetch on mount for fresh data
      refetchInterval: false, // Disable automatic polling by default
      refetchIntervalInBackground: false,
      // Optimize network requests
      networkMode: 'online',
      // Better error handling - PREVENT INFINITE RETRIES
      retry: (failureCount, error) => {
        // Don't retry on 4xx errors (except 408, 429)
        if (error?.status >= 400 && error?.status < 500 && ![408, 429].includes(error.status)) {
          return false
        }
        
        // Don't retry on specific backend errors that won't be fixed by retrying
        if (error?.message?.includes("'int' object has no attribute") ||
            error?.message?.includes("timestamp") ||
            error?.message?.includes("data type") ||
            error?.message?.includes("attribute error")) {
          return false
        }
        
        // Always retry rate limit errors (but limit attempts)
        if (isRateLimitError(error)) {
          return failureCount < 2 // Reduced from 3
        }
        
        // Retry up to 1 time for other errors (reduced from 2)
        return failureCount < 1
      },
      retryDelay: (attemptIndex, error) => {
        // Use rate limit retry delay if available
        if (isRateLimitError(error)) {
          return getRetryDelay(error) || Math.min(1000 * 2 ** attemptIndex, 10000)
        }
        
        // Exponential backoff for other errors (reduced max delay)
        return Math.min(1000 * 2 ** attemptIndex, 10000)
      }
    },
    mutations: {
      retry: (failureCount, error) => {
        // Don't retry mutations on 4xx errors (except 408, 429)
        if (error?.status >= 400 && error?.status < 500 && ![408, 429].includes(error.status)) {
          return false
        }
        
        // Don't retry on specific backend errors that won't be fixed by retrying
        if (error?.message?.includes("'int' object has no attribute") ||
            error?.message?.includes("timestamp") ||
            error?.message?.includes("data type") ||
            error?.message?.includes("attribute error")) {
          return false
        }
        
        // Always retry rate limit errors (but limit attempts)
        if (isRateLimitError(error)) {
          return failureCount < 2 // Reduced from 3
        }
        
        // Retry up to 1 time for mutations (reduced from 2)
        return failureCount < 1
      },
      retryDelay: (attemptIndex, error) => {
        // Use rate limit retry delay if available
        if (isRateLimitError(error)) {
          return getRetryDelay(error) || Math.min(1000 * 2 ** attemptIndex, 10000)
        }
        
        // Exponential backoff for other errors
        return Math.min(1000 * 2 ** attemptIndex, 10000)
      }
    }
  }
})

// Query Keys Factory
export const queryKeys = {
  tables: {
    // Schema queries
    schemas: {
      all: ['tables', 'schemas'] as const,
      lists: () => [...queryKeys.tables.schemas.all, 'list'] as const,
      list: (filters: Record<string, any>) => [...queryKeys.tables.schemas.lists(), { filters }] as const,
      details: () => [...queryKeys.tables.schemas.all, 'detail'] as const,
      detail: (id: string) => [...queryKeys.tables.schemas.details(), id] as const,
    },
    
    // Property queries
    properties: {
      all: (tableId: string) => ['tables', 'schemas', tableId, 'properties'] as const,
      lists: (tableId: string) => [...queryKeys.tables.properties.all(tableId), 'list'] as const,
      list: (tableId: string, filters: Record<string, any>) => 
        [...queryKeys.tables.properties.lists(tableId), { filters }] as const,
      details: (tableId: string) => [...queryKeys.tables.properties.all(tableId), 'detail'] as const,
      detail: (tableId: string, propertyId: string) => 
        [...queryKeys.tables.properties.details(tableId), propertyId] as const,
    },
    
    // Data queries
    data: {
      all: (tableId: string) => ['tables', 'data', tableId] as const,
      queries: (tableId: string) => [...queryKeys.tables.data.all(tableId), 'queries'] as const,
      query: (tableId: string, params: Record<string, any>) => 
        [...queryKeys.tables.data.queries(tableId), { params }] as const,
      rows: (tableId: string) => [...queryKeys.tables.data.all(tableId), 'rows'] as const,
      row: (tableId: string, rowId: string) => [...queryKeys.tables.data.rows(tableId), rowId] as const,
    },
    
    // Import queries
    imports: {
      all: ['tables', 'imports'] as const,
      preview: (tableId: string, fileHash: string) => 
        [...queryKeys.tables.imports.all, 'preview', tableId, fileHash] as const,
      status: (jobId: string) => [...queryKeys.tables.imports.all, 'status', jobId] as const,
      history: (tableId: string) => [...queryKeys.tables.imports.all, 'history', tableId] as const,
      templates: () => [...queryKeys.tables.imports.all, 'templates'] as const,
    },
    
    // Export queries
    exports: {
      all: ['tables', 'exports'] as const,
      status: (jobId: string) => [...queryKeys.tables.exports.all, 'status', jobId] as const,
      history: (tableId: string) => [...queryKeys.tables.exports.all, 'history', tableId] as const,
    },
    
    // Agent queries
    agents: {
      all: ['tables', 'agents'] as const,
      lists: () => [...queryKeys.tables.agents.all, 'list'] as const,
      details: () => [...queryKeys.tables.agents.all, 'detail'] as const,
      detail: (id: string) => [...queryKeys.tables.agents.details(), id] as const,
    },
  },
  
  // Legacy support - keeping old structure for backward compatibility during migration
  tableData: {
    all: (tableId: string) => ['tableData', tableId] as const,
    queries: (tableId: string) => [...queryKeys.tableData.all(tableId), 'queries'] as const,
    query: (tableId: string, params: Record<string, any>) => 
      [...queryKeys.tableData.queries(tableId), { params }] as const,
    rows: (tableId: string) => [...queryKeys.tableData.all(tableId), 'rows'] as const,
    row: (tableId: string, rowId: string) => [...queryKeys.tableData.rows(tableId), rowId] as const,
  },
  
  // Import queries (legacy)
  imports: {
    all: ['imports'] as const,
    preview: (tableId: string, fileHash: string) => 
      [...queryKeys.imports.all, 'preview', tableId, fileHash] as const,
    status: (jobId: string) => [...queryKeys.imports.all, 'status', jobId] as const,
  },
  
  // Agent queries (legacy)
  agents: {
    all: ['agents'] as const,
    lists: () => [...queryKeys.agents.all, 'list'] as const,
    details: () => [...queryKeys.agents.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.agents.details(), id] as const,
  },
  
  // Data source queries
  dataSources: {
    all: ['dataSources'] as const,
    lists: () => [...queryKeys.dataSources.all, 'list'] as const,
    list: (filters: Record<string, any>) => [...queryKeys.dataSources.lists(), { filters }] as const,
    details: () => [...queryKeys.dataSources.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.dataSources.details(), id] as const,
  }
}

// Cache invalidation helpers
export const invalidateQueries = {
  // Invalidate all table-related queries
  allTables: () => queryClient.invalidateQueries({ queryKey: queryKeys.tables.all }),
  
  // Invalidate specific table queries
  table: (tableId: string) => queryClient.invalidateQueries({ queryKey: queryKeys.tables.detail(tableId) }),
  
  // Invalidate table schema
  tableSchema: (tableId: string) => queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) }),
  
  // Invalidate table data queries
  tableData: (tableId: string) => queryClient.invalidateQueries({ queryKey: queryKeys.tableData.all(tableId) }),
  
  // Invalidate specific data query
  tableQuery: (tableId: string, params: Record<string, any>) => 
    queryClient.invalidateQueries({ queryKey: queryKeys.tableData.query(tableId, params) }),
  
  // Invalidate import queries
  imports: () => queryClient.invalidateQueries({ queryKey: queryKeys.imports.all }),
  
  // Invalidate specific import status
  importStatus: (jobId: string) => queryClient.invalidateQueries({ queryKey: queryKeys.imports.status(jobId) }),
}

// Prefetch helpers
export const prefetchQueries = {
  // Prefetch table schema
  tableSchema: async (tableId: string) => {
    return queryClient.prefetchQuery({
      queryKey: queryKeys.tables.schemas.detail(tableId),
      queryFn: () => import('../api/tables').then(api => api.TablesAPI.getTableSchema(tableId)),
      staleTime: 5 * 60 * 1000
    })
  },
  
  // Prefetch table data (first page)
  tableData: async (tableId: string, queryParams: Record<string, any> = {}) => {
    return queryClient.prefetchQuery({
      queryKey: queryKeys.tableData.query(tableId, queryParams),
      queryFn: () => import('../api/tables').then(api => api.TablesAPI.queryTable(tableId, queryParams)),
      staleTime: 2 * 60 * 1000
    })
  },
  
  // Prefetch next page of data
  nextPage: async (tableId: string, currentParams: Record<string, any>, nextParams: Record<string, any>) => {
    return queryClient.prefetchQuery({
      queryKey: queryKeys.tableData.query(tableId, nextParams),
      queryFn: () => import('../api/tables').then(api => api.TablesAPI.queryTable(tableId, nextParams)),
      staleTime: 2 * 60 * 1000
    })
  }
}

// Optimistic update helpers
export const optimisticUpdates = {
  // Optimistically update table schema
  updateTableSchema: (tableId: string, updates: any) => {
    queryClient.setQueryData(queryKeys.tables.schemas.detail(tableId), (oldData: any) => {
      if (!oldData) return oldData
      return {
        ...oldData,
        ...updates,
        version: oldData.version + 1,
        updated_at: Date.now()
      }
    })
  },
  
  // Optimistically update row data
  updateRow: (tableId: string, rowId: string, updates: any) => {
    // Update specific row in all relevant queries
    queryClient.setQueriesData(
      { queryKey: queryKeys.tableData.all(tableId) },
      (oldData: any) => {
        if (!oldData?.rows) return oldData
        
        return {
          ...oldData,
          rows: oldData.rows.map((row: any) => 
            row.row_id === rowId 
              ? { ...row, data: { ...row.data, ...updates }, version: row.version + 1 }
              : row
          )
        }
      }
    )
  },
  
  // Optimistically add new row
  addRow: (tableId: string, newRow: any) => {
    queryClient.setQueriesData(
      { queryKey: queryKeys.tableData.all(tableId) },
      (oldData: any) => {
        if (!oldData?.rows) return oldData
        
        return {
          ...oldData,
          rows: [newRow, ...oldData.rows],
          total: oldData.total + 1
        }
      }
    )
  },
  
  // Optimistically remove row
  removeRow: (tableId: string, rowId: string) => {
    queryClient.setQueriesData(
      { queryKey: queryKeys.tableData.all(tableId) },
      (oldData: any) => {
        if (!oldData?.rows) return oldData
        
        return {
          ...oldData,
          rows: oldData.rows.filter((row: any) => row.row_id !== rowId),
          total: Math.max(0, oldData.total - 1)
        }
      }
    )
  }
}

// Background refresh helpers
export const backgroundRefresh = {
  // Enable background refresh for active table
  enableForTable: (tableId: string) => {
    queryClient.setQueryDefaults(queryKeys.tables.schemas.detail(tableId), {
      refetchInterval: 30 * 1000, // 30 seconds
      refetchIntervalInBackground: false // Only when tab is active
    })
    
    queryClient.setQueryDefaults(queryKeys.tableData.all(tableId), {
      refetchInterval: 60 * 1000, // 1 minute
      refetchIntervalInBackground: false
    })
  },
  
  // Disable background refresh
  disableForTable: (tableId: string) => {
    queryClient.setQueryDefaults(queryKeys.tables.schemas.detail(tableId), {
      refetchInterval: false
    })
    
    queryClient.setQueryDefaults(queryKeys.tableData.all(tableId), {
      refetchInterval: false
    })
  }
}
