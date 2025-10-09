import React from 'react';
import { queryClient } from './api/query-config';
import { queryKeys } from './api/query-config';
import { apiClient } from './api/client';
import { TABLES_ENDPOINTS } from './api/endpoints/tables';

/**
 * Route-level prefetching utilities for React Router v7
 * Prefetch data before navigation to improve perceived performance
 */

export interface PrefetchOptions {
  priority?: 'high' | 'medium' | 'low';
  staleTime?: number;
  gcTime?: number;
}

/**
 * Prefetch table schema data
 */
export async function prefetchTableSchema(
  tableId: string, 
  options: PrefetchOptions = {}
) {
  const { priority = 'medium', staleTime = 5 * 60 * 1000, gcTime = 10 * 60 * 1000 } = options;
  
  return queryClient.prefetchQuery({
    queryKey: queryKeys.tables.schemas.detail(tableId),
    queryFn: async () => {
      return await apiClient.get(TABLES_ENDPOINTS.SCHEMAS.GET(tableId));
    },
    staleTime,
    gcTime,
  });
}

/**
 * Prefetch table data
 */
export async function prefetchTableData(
  tableId: string,
  query: Record<string, any> = { limit: 50, offset: 0 },
  options: PrefetchOptions = {}
) {
  const { priority = 'medium', staleTime = 2 * 60 * 1000, gcTime = 5 * 60 * 1000 } = options;
  
  return queryClient.prefetchQuery({
    queryKey: queryKeys.tableData.query(tableId, query),
    queryFn: async () => {
      return await apiClient.post(TABLES_ENDPOINTS.DATA.QUERY(tableId), query);
    },
    staleTime,
    gcTime,
  });
}

/**
 * Prefetch table list data
 */
export async function prefetchTableList(options: PrefetchOptions = {}) {
  const { priority = 'low', staleTime = 5 * 60 * 1000, gcTime = 10 * 60 * 1000 } = options;
  
  return queryClient.prefetchQuery({
    queryKey: queryKeys.tables.all(),
    queryFn: async () => {
      return await apiClient.get(TABLES_ENDPOINTS.SCHEMAS.LIST());
    },
    staleTime,
    gcTime,
  });
}

/**
 * Prefetch multiple table schemas in parallel
 */
export async function prefetchMultipleTableSchemas(
  tableIds: string[],
  options: PrefetchOptions = {}
) {
  const promises = tableIds.map(tableId => 
    prefetchTableSchema(tableId, options)
  );
  
  return Promise.allSettled(promises);
}

/**
 * Prefetch data for table edit route
 */
export async function prefetchTableEditData(tableId: string) {
  const promises = [
    prefetchTableSchema(tableId, { priority: 'high' }),
    prefetchTableData(tableId, { limit: 50, offset: 0 }, { priority: 'medium' })
  ];
  
  return Promise.allSettled(promises);
}

/**
 * Prefetch data for table list route
 */
export async function prefetchTableListData() {
  return prefetchTableList({ priority: 'high' });
}

/**
 * Hook for prefetching on hover/focus
 */
export function usePrefetchOnHover() {
  const prefetchTableSchemaOnHover = React.useCallback(
    (tableId: string) => {
      // Use requestIdleCallback for non-blocking prefetch
      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => {
          prefetchTableSchema(tableId, { priority: 'low' });
        });
      } else {
        // Fallback for browsers without requestIdleCallback
        setTimeout(() => {
          prefetchTableSchema(tableId, { priority: 'low' });
        }, 100);
      }
    },
    []
  );

  const prefetchTableDataOnHover = React.useCallback(
    (tableId: string) => {
      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => {
          prefetchTableData(tableId, { limit: 50, offset: 0 }, { priority: 'low' });
        });
      } else {
        setTimeout(() => {
          prefetchTableData(tableId, { limit: 50, offset: 0 }, { priority: 'low' });
        }, 100);
      }
    },
    []
  );

  return {
    prefetchTableSchemaOnHover,
    prefetchTableDataOnHover,
  };
}

/**
 * Prefetch critical data on app initialization
 */
export async function prefetchCriticalData() {
  const promises = [
    prefetchTableList({ priority: 'high' }),
  ];
  
  return Promise.allSettled(promises);
}

/**
 * Prefetch data based on user behavior patterns
 */
export class PrefetchManager {
  private prefetchedTables = new Set<string>();
  private prefetchQueue = new Set<string>();
  
  /**
   * Prefetch table data when user shows interest
   */
  async prefetchOnInterest(tableId: string) {
    if (this.prefetchedTables.has(tableId) || this.prefetchQueue.has(tableId)) {
      return;
    }
    
    this.prefetchQueue.add(tableId);
    
    try {
      await prefetchTableSchema(tableId, { priority: 'low' });
      this.prefetchedTables.add(tableId);
    } catch (error) {
      console.warn('Failed to prefetch table schema:', error);
    } finally {
      this.prefetchQueue.delete(tableId);
    }
  }
  
  /**
   * Prefetch table data when user is likely to navigate
   */
  async prefetchOnNavigation(tableId: string) {
    if (this.prefetchedTables.has(tableId)) {
      return;
    }
    
    try {
      await prefetchTableEditData(tableId);
      this.prefetchedTables.add(tableId);
    } catch (error) {
      console.warn('Failed to prefetch table edit data:', error);
    }
  }
  
  /**
   * Check if table is already prefetched
   */
  isPrefetched(tableId: string): boolean {
    return this.prefetchedTables.has(tableId);
  }
  
  /**
   * Clear prefetch cache
   */
  clearCache() {
    this.prefetchedTables.clear();
    this.prefetchQueue.clear();
  }
}

// Global prefetch manager instance
export const prefetchManager = new PrefetchManager();
