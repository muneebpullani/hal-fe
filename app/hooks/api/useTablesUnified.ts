import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TablesAPI } from '../../lib/api/tables-unified';
import { queryKeys } from '../../lib/api/query-config';
import { toast } from 'sonner';
import type {
  CreateTableRequest,
  UpdateTableRequest,
  PatchTableRequest,
  CreateRowRequest,
  UpdateRowRequest,
  PatchRowRequest,
  QueryRequest,
  BulkCreateRequest,
  BulkUpdateRequest,
  BulkDeleteRequest,
  ImportPreviewRequest,
  ImportExecuteRequest,
} from '../../lib/api/tables';
import type {
  CreatePropertyRequest,
  UpdatePropertyRequest,
  BulkPropertyRequest,
  PropertyReorderRequest,
  ExportOptions,
} from '../../lib/api/tables-unified';

// Schema Management Hooks
export function useTableSchemas(filters?: Record<string, any>) {
  return useQuery({
    queryKey: queryKeys.tables.schemas.list(filters || {}),
    queryFn: () => TablesAPI.schemas.list(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useTableSchema(tableId: string) {
  return useQuery({
    queryKey: queryKeys.tables.schemas.detail(tableId),
    queryFn: () => TablesAPI.schemas.get(tableId),
    enabled: !!tableId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCreateTable() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateTableRequest) => TablesAPI.schemas.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.all });
      toast.success('Table created successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to create table: ${error.message}`);
    },
  });
}

export function useUpdateTableSchema(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdateTableRequest) => TablesAPI.schemas.update(tableId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.all });
      toast.success('Table schema updated successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to update table schema: ${error.message}`);
    },
  });
}

export function usePatchTableSchema(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: PatchTableRequest) => TablesAPI.schemas.patch(tableId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.all });
      toast.success('Table schema updated successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to update table schema: ${error.message}`);
    },
  });
}

export function useDeleteTable(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => TablesAPI.schemas.delete(tableId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.all });
      toast.success('Table deleted successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to delete table: ${error.message}`);
    },
  });
}

// Property Management Hooks
export function useTableProperties(tableId: string) {
  return useQuery({
    queryKey: queryKeys.tables.properties.list(tableId, {}),
    queryFn: () => TablesAPI.properties.list(tableId),
    enabled: !!tableId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCreateProperty(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreatePropertyRequest) => TablesAPI.properties.create(tableId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.properties.all(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) });
      toast.success('Property created successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to create property: ${error.message}`);
    },
  });
}

export function useUpdateProperty(tableId: string, propertyId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdatePropertyRequest) => TablesAPI.properties.update(tableId, propertyId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.properties.detail(tableId, propertyId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.properties.all(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) });
      toast.success('Property updated successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to update property: ${error.message}`);
    },
  });
}

export function useDeleteProperty(tableId: string, propertyId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => TablesAPI.properties.delete(tableId, propertyId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.properties.all(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) });
      toast.success('Property deleted successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to delete property: ${error.message}`);
    },
  });
}

export function useBulkCreateProperties(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: BulkPropertyRequest) => TablesAPI.properties.bulkCreate(tableId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.properties.all(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) });
      toast.success('Properties created successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to create properties: ${error.message}`);
    },
  });
}

export function useReorderProperties(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: PropertyReorderRequest) => TablesAPI.properties.reorder(tableId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.properties.all(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) });
      toast.success('Properties reordered successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to reorder properties: ${error.message}`);
    },
  });
}

// Data Management Hooks
export function useTableData(tableId: string, query: QueryRequest = {}) {
  return useQuery({
    queryKey: queryKeys.tables.data.query(tableId, query),
    queryFn: () => TablesAPI.data.query(tableId, query),
    enabled: !!tableId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useTableRow(tableId: string, rowId: string) {
  return useQuery({
    queryKey: queryKeys.tables.data.row(tableId, rowId),
    queryFn: () => TablesAPI.data.getRow(tableId, rowId),
    enabled: !!tableId && !!rowId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

export function useCreateRow(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateRowRequest) => TablesAPI.data.createRow(tableId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.data.all(tableId) });
      toast.success('Row created successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to create row: ${error.message}`);
    },
  });
}

export function useUpdateRow(tableId: string, rowId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdateRowRequest) => TablesAPI.data.updateRow(tableId, rowId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.data.row(tableId, rowId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.data.all(tableId) });
      toast.success('Row updated successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to update row: ${error.message}`);
    },
  });
}

export function usePatchRow(tableId: string, rowId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: PatchRowRequest) => TablesAPI.data.patchRow(tableId, rowId, data),
    onMutate: async (data) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tables.data.all(tableId) });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData(queryKeys.tables.data.all(tableId));

      // Optimistically update the cache
      queryClient.setQueriesData(
        { queryKey: queryKeys.tables.data.all(tableId) },
        (oldData: any) => {
          if (!oldData?.rows) return oldData;
          
          return {
            ...oldData,
            rows: oldData.rows.map((row: any) => 
              row._id === rowId ? { ...row, ...data.data } : row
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
        queryClient.setQueryData(queryKeys.tables.data.all(tableId), context.previousData);
      }
      toast.error(`Failed to update row: ${err.message}`);
    },
    onSuccess: (updatedRow) => {
      // Update cache with server response
      queryClient.setQueriesData(
        { queryKey: queryKeys.tables.data.all(tableId) },
        (oldData: any) => {
          if (!oldData?.rows) return oldData;
          
          return {
            ...oldData,
            rows: oldData.rows.map((row: any) => 
              row._id === rowId ? { ...row, ...updatedRow } : row
            )
          };
        }
      );
      toast.success('Row updated successfully');
    },
    onSettled: () => {
      // Always refetch after error or success to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.data.all(tableId) });
    },
  });
}

export function useDeleteRow(tableId: string, rowId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => TablesAPI.data.deleteRow(tableId, rowId),
    onMutate: async () => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tables.data.all(tableId) });

      // Snapshot the previous value
      const previousData = queryClient.getQueryData(queryKeys.tables.data.all(tableId));

      // Optimistically remove the row from cache
      queryClient.setQueriesData(
        { queryKey: queryKeys.tables.data.all(tableId) },
        (oldData: any) => {
          if (!oldData?.rows) return oldData;
          
          return {
            ...oldData,
            rows: oldData.rows.filter((row: any) => row._id !== rowId),
            total: oldData.total - 1
          };
        }
      );

      // Return a context object with the snapshotted value
      return { previousData };
    },
    onError: (err: any, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousData) {
        queryClient.setQueryData(queryKeys.tables.data.all(tableId), context.previousData);
      }
      toast.error(`Failed to delete row: ${err.message}`);
    },
    onSuccess: () => {
      toast.success('Row deleted successfully');
    },
    onSettled: () => {
      // Always refetch after error or success to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.data.all(tableId) });
    },
  });
}

// Bulk Operations Hooks
export function useBulkCreateRows(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: BulkCreateRequest) => TablesAPI.data.bulkCreate(tableId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.data.all(tableId) });
      toast.success('Rows created successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to create rows: ${error.message}`);
    },
  });
}

export function useBulkUpdateRows(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: BulkUpdateRequest) => TablesAPI.data.bulkUpdate(tableId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.data.all(tableId) });
      toast.success('Rows updated successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to update rows: ${error.message}`);
    },
  });
}

export function useBulkDeleteRows(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (rowIds: string[]) => TablesAPI.data.bulkDelete(tableId, rowIds),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.data.all(tableId) });
      toast.success('Rows deleted successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to delete rows: ${error.message}`);
    },
  });
}

// Import Hooks
export function useImportPreview(tableId: string) {
  return useMutation({
    mutationFn: (data: ImportPreviewRequest) => TablesAPI.import.preview(tableId, data),
    onError: (error: any) => {
      toast.error(`Failed to preview import: ${error.message}`);
    },
  });
}

export function useImportExecute(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: ImportExecuteRequest) => TablesAPI.import.execute(tableId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.data.all(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) });
      toast.success('Import started successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to execute import: ${error.message}`);
    },
  });
}

export function useImportStatus(importJobId: string) {
  return useQuery({
    queryKey: queryKeys.tables.imports.status(importJobId),
    queryFn: () => TablesAPI.import.getStatus(importJobId),
    enabled: !!importJobId,
    refetchInterval: 2000, // Poll every 2 seconds
  });
}

// Export Hooks
export function useExportCsv(tableId: string) {
  return useMutation({
    mutationFn: (options?: ExportOptions) => TablesAPI.export.csv(tableId, options),
    onSuccess: () => {
      toast.success('CSV export started successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to export CSV: ${error.message}`);
    },
  });
}

export function useExportJson(tableId: string) {
  return useMutation({
    mutationFn: (options?: ExportOptions) => TablesAPI.export.json(tableId, options),
    onSuccess: () => {
      toast.success('JSON export started successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to export JSON: ${error.message}`);
    },
  });
}

export function useExportExcel(tableId: string) {
  return useMutation({
    mutationFn: (options?: ExportOptions) => TablesAPI.export.excel(tableId, options),
    onSuccess: () => {
      toast.success('Excel export started successfully');
    },
    onError: (error: any) => {
      toast.error(`Failed to export Excel: ${error.message}`);
    },
  });
}

export function useExportStatus(exportJobId: string) {
  return useQuery({
    queryKey: queryKeys.tables.exports.status(exportJobId),
    queryFn: () => TablesAPI.export.getStatus(exportJobId),
    enabled: !!exportJobId,
    refetchInterval: 2000, // Poll every 2 seconds
  });
}

// Agent Hooks
export function useAgentTables() {
  return useQuery({
    queryKey: queryKeys.tables.agents.lists(),
    queryFn: () => TablesAPI.agents.list(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useAgentTableSchema(tableId: string) {
  return useQuery({
    queryKey: queryKeys.tables.agents.detail(tableId),
    queryFn: () => TablesAPI.agents.getSchema(tableId),
    enabled: !!tableId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useAgentTableQuery(tableId: string) {
  return useMutation({
    mutationFn: (query: QueryRequest) => TablesAPI.agents.query(tableId, query),
    onError: (error: any) => {
      toast.error(`Failed to query table: ${error.message}`);
    },
  });
}

