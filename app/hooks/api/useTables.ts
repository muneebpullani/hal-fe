import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api/client';
import { TABLES_ENDPOINTS } from '../../lib/api/endpoints/tables';
// Define types locally to avoid import issues
interface TableField {
  type: 'string' | 'number' | 'boolean' | 'date' | 'email' | 'url' | 'select';
  required: boolean;
  display_name: string;
  description?: string | null;
  query_metadata?: any;
  max_length?: number | null;
  min_value?: number | null;
  max_value?: number | null;
  indexed: boolean;
  validation_rules?: any | null;
  added_at: string;
  added_by: string;
  // Legacy fields for backward compatibility
  label?: string;
  placeholder?: string;
  validation?: {
    min_length?: number;
    max_length?: number;
    min?: number;
    max?: number;
    pattern?: string;
  };
  options?: Array<{ value: string; label: string }>;
}

interface TableSchema {
  table_id: string;
  table_name: string;
  description?: string;
  tenant_id: string;
  user_id: string;
  properties: Record<string, TableField>; // Main backend field
  fields?: Record<string, TableField>; // Optional for backward compatibility
  ui: {
    display_order: string[];
    hidden_fields?: string[];
    field_groups?: Record<string, string[]>;
  };
  suggested_indexes: Array<{
    field: string;
    unique?: boolean;
    type?: string;
  }>;
  created_at: string; // Backend returns ISO string
  updated_at: string; // Backend returns ISO string
  version: number;
}

interface TableListItem {
  table_id: string;
  table_name: string;
  description: string;
  tenant_id: string;
  user_id: string;
  field_count: number;
  row_count: number;
  created_at: number;
  updated_at: number;
  version: number;
}

interface TableRow {
  row_id: string;
  data: Record<string, any>;
  metadata: {
    tenant_id: string;
    table_id: string;
    user_id: string;
    created_at: number;
    updated_at: number;
    version: number;
    is_deleted: boolean;
  };
}

interface TableQueryRequest {
  page?: number;
  page_size?: number;
  sort?: Record<string, 'asc' | 'desc'>;
  filters?: Record<string, any>;
  search?: string;
  where?: Record<string, any>;
  limit?: number;
  offset?: number;
  include_metadata?: boolean;
}

interface TableQueryResponse {
  rows: Array<{
    _id: string;
    __meta: {
      tenant_id: string;
      table_id: string;
      user_id: string;
      created_at: string;
      updated_at: string;
      updated_by: string;
      version: number;
      is_deleted: boolean;
      deleted_at: string | null;
      deleted_by: string | null;
    };
    [fieldName: string]: any; // Dynamic field names
  }>;
  total: number;
  page: number;
  page_size: number;
  has_more: boolean;
  next_cursor: string | null;
  fields_projected: string[] | null;
}

interface CreateTableRequest {
  table_name: string;
  description: string;
  properties: Record<string, TableField>;
  ui: {
    display_order: string[];
    hidden_fields: string[];
    field_groups: Record<string, string[]>;
  };
  suggested_indexes: Array<{
    field: string;
    unique?: boolean;
    type?: string;
  }>;
}

interface UpdateTableRequest {
  description?: string;
  fields?: Record<string, TableField>;
  ui?: {
    display_order?: string[];
    hidden_fields?: string[];
    field_groups?: Record<string, string[]>;
  };
  suggested_indexes?: Array<{
    field: string;
    unique?: boolean;
    type?: string;
  }>;
}

interface BulkCreateRequest {
  rows: Array<{ data: Record<string, any> }>;
}

interface BulkUpdateRequest {
  updates: Array<{
    row_id: string;
    data: Record<string, any>;
  }>;
}

interface BulkDeleteRequest {
  row_ids: string[];
}

interface BulkOperationResponse {
  success_count: number;
  error_count: number;
  results: Array<{
    row_id: string;
    status: 'created' | 'updated' | 'deleted' | 'error';
    data?: Record<string, any>;
    error?: string;
  }>;
  errors: Array<{
    row_id?: string;
    error: string;
  }>;
}

// Query keys
export const tableKeys = {
  all: ['tables'] as const,
  schemas: () => [...tableKeys.all, 'schemas'] as const,
  schema: (tableId: string) => [...tableKeys.schemas(), tableId] as const,
  data: (tableId: string) => [...tableKeys.all, 'data', tableId] as const,
  query: (tableId: string, query: TableQueryRequest) => [...tableKeys.data(tableId), 'query', query] as const,
};

// Schema Management Hooks
export function useTableSchemas() {
  return useQuery({
    queryKey: tableKeys.schemas(),
    queryFn: async () => {
      return await apiClient.get<TableListItem[]>(TABLES_ENDPOINTS.SCHEMAS.LIST());
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useTableSchema(tableId: string) {
  return useQuery({
    queryKey: tableKeys.schema(tableId),
    queryFn: async () => {
      try {
        return await apiClient.get<TableSchema>(TABLES_ENDPOINTS.SCHEMAS.GET(tableId));
      } catch (error: any) {
        // Handle 404 errors specifically - don't retry if table doesn't exist
        if (error?.response?.status === 404 || 
            error?.message?.includes('404') || 
            error?.message?.includes('not found')) {
          throw new Error(`Table '${tableId}' not found`);
        }
        throw error;
      }
    },
    enabled: !!tableId,
    staleTime: 5 * 60 * 1000,
    retry: (failureCount, error) => {
      // Don't retry if table doesn't exist
      if (error?.message?.includes('not found') || 
          error?.message?.includes('404')) {
        return false;
      }
      // Use default retry logic for other errors
      return failureCount < 3;
    },
  });
}



export function useDeleteTable() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (tableId: string) => {
      return await apiClient.delete(TABLES_ENDPOINTS.SCHEMAS.DELETE(tableId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: tableKeys.schemas() });
    },
  });
}

// Data Management Hooks
export function useTableData(tableId: string, query: TableQueryRequest = {}) {
  // Memoize the query key to prevent unnecessary re-renders
  const queryKey = React.useMemo(() => tableKeys.query(tableId, query), [
    tableId, 
    query?.limit, 
    query?.offset, 
    query?.sort, 
    query?.filter,
    JSON.stringify(query?.where || {})
  ]);
  
  return useQuery({
    queryKey,
    queryFn: async () => {
      console.log('🔍 Fetching table data for:', tableId);
      console.log('📋 Query params:', query);
      const result = await apiClient.post<TableQueryResponse>(TABLES_ENDPOINTS.DATA.QUERY(tableId), query);
      console.log('📊 Table data response:', result);
      return result;
    },
    enabled: !!tableId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useTableRow(tableId: string, rowId: string) {
  return useQuery({
    queryKey: [...tableKeys.data(tableId), 'row', rowId],
    queryFn: async () => {
      return await apiClient.get<TableRow>(TABLES_ENDPOINTS.DATA.GET_ROW(tableId, rowId));
    },
    enabled: !!tableId && !!rowId,
    staleTime: 2 * 60 * 1000,
  });
}

export function useCreateRow() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, data }: { tableId: string; data: Record<string, any> }) => {
      return await apiClient.post<TableRow>(TABLES_ENDPOINTS.DATA.CREATE_ROW(tableId), { data });
    },
    onSuccess: (_, { tableId }) => {
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
    },
  });
}

export function useUpdateRow() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, rowId, data }: { tableId: string; rowId: string; data: Record<string, any> }) => {
      return await apiClient.patch<TableRow>(TABLES_ENDPOINTS.DATA.UPDATE_ROW(tableId, rowId), { data });
    },
    onSuccess: (_, { tableId }) => {
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
    },
  });
}


export function useDeleteRow() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, rowId }: { tableId: string; rowId: string }) => {
      return await apiClient.delete(TABLES_ENDPOINTS.DATA.DELETE_ROW(tableId, rowId));
    },
    onSuccess: (_, { tableId }) => {
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
    },
  });
}

// Bulk Operations Hooks
export function useBulkCreateRows() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, data }: { tableId: string; data: BulkCreateRequest }) => {
      return await apiClient.post<BulkOperationResponse>(TABLES_ENDPOINTS.DATA.BULK_CREATE(tableId), data);
    },
    onSuccess: (_, { tableId }) => {
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
    },
  });
}

export function useBulkUpdateRows() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, data }: { tableId: string; data: BulkUpdateRequest }) => {
      return await apiClient.put<BulkOperationResponse>(TABLES_ENDPOINTS.DATA.BULK_UPDATE(tableId), data);
    },
    onSuccess: (_, { tableId }) => {
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
    },
  });
}

export function useBulkDeleteRows() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, data }: { tableId: string; data: BulkDeleteRequest }) => {
      return await apiClient.delete<BulkOperationResponse>(TABLES_ENDPOINTS.DATA.BULK_DELETE(tableId), data);
    },
    onSuccess: (_, { tableId }) => {
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
    },
  });
}
