import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api/client';
import { TABLES_ENDPOINTS } from '../../lib/api/endpoints/tables';
import { queryKeys } from '../../lib/api/query-config';
import { toast } from 'sonner';

// Define tableKeys locally to match useTables.ts
const tableKeys = {
  all: ['tables'] as const,
  schemas: () => [...tableKeys.all, 'schemas'] as const,
  schema: (tableId: string) => [...tableKeys.schemas(), tableId] as const,
  data: (tableId: string) => [...tableKeys.all, 'data', tableId] as const,
  query: (tableId: string, query: any) => [...tableKeys.data(tableId), 'query', query] as const,
};

export interface RowUpdateData {
  [fieldName: string]: any;
}

export interface RowUpdateRequest {
  data: RowUpdateData;
  version: number;
}

export interface CreateRowData {
  [fieldName: string]: any;
}

export interface BulkUpdateData {
  row_id: string;
  data: RowUpdateData;
}

export interface BulkCreateData {
  data: CreateRowData[];
}

// Hook for creating a new row with single or multiple fields
export function useCreateRow() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, data }: { tableId: string; data: CreateRowData }) => {
      return await apiClient.post(TABLES_ENDPOINTS.DATA.CREATE_ROW(tableId), { data });
    },
    onSuccess: (response, { tableId }) => {
      // Optimistic update: add the new row to the cache immediately
      queryClient.setQueriesData(
        { queryKey: tableKeys.data(tableId) },
        (oldData: any) => {
          if (!oldData?.rows) return oldData;
          
          return {
            ...oldData,
            rows: [response, ...oldData.rows],
            total: oldData.total + 1
          };
        }
      );
      
      // Also invalidate to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
      toast.success('Row created successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to create row: ${error.message || 'Unknown error'}`);
    },
  });
}

// Hook for creating an empty row
export function useCreateEmptyRow() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId }: { tableId: string }) => {
      return await apiClient.post(TABLES_ENDPOINTS.DATA.CREATE_ROW(tableId), { data: {} });
    },
    onSuccess: (response, { tableId }) => {
      // Optimistic update: add the new row to the cache immediately
      queryClient.setQueriesData(
        { queryKey: tableKeys.data(tableId) },
        (oldData: any) => {
          if (!oldData?.rows) return oldData;
          
          return {
            ...oldData,
            rows: [response, ...oldData.rows],
            total: oldData.total + 1
          };
        }
      );
      
      // Also invalidate to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
      toast.success('Empty row added successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to add row: ${error.message || 'Unknown error'}`);
    },
  });
}

// Hook for updating an existing row (single or multiple fields) with optimistic locking
export function useUpdateRow() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, rowId, data, version }: { tableId: string; rowId: string; data: RowUpdateData; version: number }) => {
      return await apiClient.patch(TABLES_ENDPOINTS.DATA.UPDATE_ROW(tableId, rowId), { data, version });
    },
    onMutate: async ({ tableId, rowId, data }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: tableKeys.data(tableId) });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData(tableKeys.data(tableId));

      // Optimistically update the cache
      queryClient.setQueriesData(
        { queryKey: tableKeys.data(tableId) },
        (oldData: any) => {
          if (!oldData?.rows) return oldData;
          
          return {
            ...oldData,
            rows: oldData.rows.map((row: any) => 
              row._id === rowId ? { ...row, ...data } : row
            )
          };
        }
      );

      // Return a context object with the snapshotted value
      return { previousData };
    },
    onError: (err: any, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousData) {
        queryClient.setQueryData(tableKeys.data(variables.tableId), context.previousData);
      }
      
      if (err.response?.status === 409) {
        toast.error('Version conflict: Row was modified by another user. Please refresh and try again.');
      } else {
        toast.error(`Failed to update row: ${err.message || 'Unknown error'}`);
      }
    },
    onSuccess: (response, { tableId, rowId }) => {
      // Update cache with server response
      queryClient.setQueriesData(
        { queryKey: tableKeys.data(tableId) },
        (oldData: any) => {
          if (!oldData?.rows) return oldData;
          
          return {
            ...oldData,
            rows: oldData.rows.map((row: any) => 
              row._id === rowId ? { ...row, ...(response as any) } : row
            )
          };
        }
      );
      
      toast.success('Row updated successfully');
    },
    onSettled: (data, error, variables) => {
      // Always refetch after error or success to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: tableKeys.data(variables.tableId) });
    },
  });
}

// Hook for bulk creating multiple rows
export function useBulkCreateRows() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, data }: { tableId: string; data: BulkCreateData }) => {
      console.log('🚀 Bulk creating rows:', data);
      return await apiClient.post(TABLES_ENDPOINTS.DATA.BULK_CREATE(tableId), data);
    },
    onSuccess: (response, { tableId, data }) => {
      console.log('✅ Rows created successfully:', response);
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
      toast.success(`${data.data.length} rows created successfully`);
    },
    onError: (error: any) => {
      console.error('❌ Failed to bulk create rows:', error);
      toast.error(`Failed to create rows: ${error.message || 'Unknown error'}`);
    },
  });
}

// Hook for bulk updating multiple rows
export function useBulkUpdateRows() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, data }: { tableId: string; data: BulkUpdateData[] }) => {
      console.log('🚀 Bulk updating rows:', data);
      return await apiClient.patch(TABLES_ENDPOINTS.DATA.BULK_UPDATE(tableId), { data });
    },
    onSuccess: (response, { tableId, data }) => {
      console.log('✅ Rows updated successfully:', response);
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
      toast.success(`${data.length} rows updated successfully`);
    },
    onError: (error: any) => {
      console.error('❌ Failed to bulk update rows:', error);
      toast.error(`Failed to update rows: ${error.message || 'Unknown error'}`);
    },
  });
}

// Hook for deleting a row
export function useDeleteRow() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, rowId }: { tableId: string; rowId: string }) => {
      console.log('🚀 Deleting row:', { tableId, rowId });
      return await apiClient.delete(TABLES_ENDPOINTS.DATA.DELETE_ROW(tableId, rowId));
    },
    onSuccess: (response, { tableId }) => {
      console.log('✅ Row deleted successfully:', response);
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
      toast.success('Row deleted successfully');
    },
    onError: (error: any) => {
      console.error('❌ Failed to delete row:', error);
      toast.error(`Failed to delete row: ${error.message || 'Unknown error'}`);
    },
  });
}

// Hook for bulk deleting rows
export function useBulkDeleteRows() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ tableId, rowIds }: { tableId: string; rowIds: string[] }) => {
      console.log('🚀 Bulk deleting rows:', rowIds);
      return await apiClient.delete(TABLES_ENDPOINTS.DATA.BULK_DELETE(tableId), { 
        data: { row_ids: rowIds } 
      });
    },
    onSuccess: (response, { tableId, rowIds }) => {
      console.log('✅ Rows deleted successfully:', response);
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
      toast.success(`${rowIds.length} rows deleted successfully`);
    },
    onError: (error: any) => {
      console.error('❌ Failed to bulk delete rows:', error);
      toast.error(`Failed to delete rows: ${error.message || 'Unknown error'}`);
    },
  });
}

// Hook for updating a single cell with optimistic updates
export function useUpdateCell(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ rowId, fieldName, value, version, onRollback }: { 
      rowId: string; 
      fieldName: string; 
      value: any; 
      version: number;
      onRollback?: () => void;
    }) => {
      return await apiClient.patch(TABLES_ENDPOINTS.DATA.UPDATE_ROW(tableId, rowId), { 
        data: { [fieldName]: value }, 
        version 
      });
    },
    onMutate: async ({ rowId, fieldName, value, onRollback }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: tableKeys.data(tableId) });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData(tableKeys.data(tableId));

      // Optimistically update the cache
      queryClient.setQueriesData(
        { queryKey: tableKeys.data(tableId) },
        (oldData: any) => {
          if (!oldData?.rows) return oldData;
          
          return {
            ...oldData,
            rows: oldData.rows.map((row: any) => 
              row._id === rowId ? { ...row, [fieldName]: value } : row
            )
          };
        }
      );

      // Return a context object with the snapshotted value and rollback callback
      return { previousData, onRollback };
    },
    onError: (err, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousData) {
        queryClient.setQueryData(tableKeys.data(tableId), context.previousData);
      }
      // Also call the component-level rollback
      if (context?.onRollback) {
        context.onRollback();
      }
      toast.error(`Failed to update cell: ${err.message || 'Unknown error'}`);
    },
    onSuccess: () => {
      toast.success('Cell updated successfully');
    },
    onSettled: () => {
      // Always refetch after error or success to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
    },
  });
}

// Comprehensive hook that handles all row operations
export function useRowOperations(tableId: string) {
  const createRow = useCreateRow();
  const createEmptyRow = useCreateEmptyRow();
  const updateRow = useUpdateRow();
  const updateCell = useUpdateCell(tableId);
  const bulkCreateRows = useBulkCreateRows();
  const bulkUpdateRows = useBulkUpdateRows();
  const deleteRow = useDeleteRow();
  const bulkDeleteRows = useBulkDeleteRows();

  return {
    // Single row operations
    createRow: (data: CreateRowData) => {
      return createRow.mutate({ tableId, data });
    },
    createEmptyRow: () => {
      return createEmptyRow.mutate({ tableId });
    },
    updateRow: (rowId: string, data: RowUpdateData, version: number) => {
      return updateRow.mutate({ tableId, rowId, data, version });
    },
    updateCell: (rowId: string, fieldName: string, value: any, version: number, onRollback?: () => void) => {
      return updateCell.mutate({ rowId, fieldName, value, version, onRollback });
    },
    deleteRow: (rowId: string) => deleteRow.mutate({ tableId, rowId }),
    
    // Bulk operations
    bulkCreateRows: (data: BulkCreateData) => bulkCreateRows.mutate({ tableId, data }),
    bulkUpdateRows: (data: BulkUpdateData[]) => bulkUpdateRows.mutate({ tableId, data }),
    bulkDeleteRows: (rowIds: string[]) => bulkDeleteRows.mutate({ tableId, rowIds }),
    
    // Mutation states
    isCreating: createRow.isPending,
    isCreatingEmpty: createEmptyRow.isPending,
    isUpdating: updateRow.isPending,
    isUpdatingCell: updateCell.isPending,
    isDeleting: deleteRow.isPending,
    isBulkCreating: bulkCreateRows.isPending,
    isBulkUpdating: bulkUpdateRows.isPending,
    isBulkDeleting: bulkDeleteRows.isPending,
    
    // Individual mutations for advanced usage
    createRowMutation: createRow,
    createEmptyRowMutation: createEmptyRow,
    updateRowMutation: updateRow,
    updateCellMutation: updateCell,
    deleteRowMutation: deleteRow,
    bulkCreateRowsMutation: bulkCreateRows,
    bulkUpdateRowsMutation: bulkUpdateRows,
    bulkDeleteRowsMutation: bulkDeleteRows,
  };
}
