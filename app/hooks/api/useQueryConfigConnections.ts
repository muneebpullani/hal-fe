import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api/client';
import { toast } from 'sonner';

// API Endpoints
const QUERY_CONFIG_ENDPOINTS = {
  GET_TABLE_CONFIGS: (tableId: string) => `/query-configs/tables/${tableId}`,
  GET_CONNECTED_CONFIGS: (tableId: string) => `/tables/schemas/tables/${tableId}/query-configs`,
  ADD_CONFIG_TO_TABLE: (tableId: string, queryId: string) => `/tables/schemas/tables/${tableId}/query-configs/${queryId}`,
  REMOVE_CONFIG_FROM_TABLE: (tableId: string, queryId: string) => `/tables/schemas/tables/${tableId}/query-configs/${queryId}`,
};

// Types
export interface QueryConfig {
  query_id: string;
  name: string;
  description: string;
  table_id: string;
  query_type: 'search' | 'filter' | 'aggregation' | 'export' | 'analytics';
  queryable_properties: string[];
  returnable_properties?: string[] | null;
  query_logic?: any;
  permissions?: any;
  tags?: string[];
  created_at: number;
  updated_at: number;
  created_by: string;
  updated_by: string;
  usage_count?: number;
  last_used?: number | null;
  input_schema?: any;
  output_schema?: any;
}

export interface TableQueryConfigInfo {
  table_id: string;
  table_name: string;
  description?: string;
  total_query_configs: number;
  connected_query_configs: QueryConfig[];
  available_query_configs: QueryConfig[];
}

// Query Keys
const queryKeys = {
  tableQueryConfigs: (tableId: string) => ['table-query-configs', tableId] as const,
  connectedConfigs: (tableId: string) => ['connected-configs', tableId] as const,
};

// Hooks
export function useTableQueryConfigs(tableId: string, tableName?: string, connectedConfigIds?: string[]) {
  return useQuery({
    queryKey: queryKeys.tableQueryConfigs(tableId),
    queryFn: async (): Promise<TableQueryConfigInfo> => {
      try {
        const response = await apiClient.get<QueryConfig[]>(
          QUERY_CONFIG_ENDPOINTS.GET_TABLE_CONFIGS(tableId)
        );
        
        // Transform the array response into TableQueryConfigInfo structure
        const allQueryConfigs = response || [];
        const connectedIds = connectedConfigIds || [];
        
        // Separate connected vs available configs
        const connectedQueryConfigs = allQueryConfigs.filter(config => 
          connectedIds.includes(config.query_id)
        );
        const availableQueryConfigs = allQueryConfigs.filter(config => 
          !connectedIds.includes(config.query_id)
        );
        
        const tableInfo: TableQueryConfigInfo = {
          table_id: tableId,
          table_name: tableName || 'Table',
          description: 'Data table',
          total_query_configs: allQueryConfigs.length,
          connected_query_configs: connectedQueryConfigs,
          available_query_configs: availableQueryConfigs
        };
        
        return tableInfo;
      } catch (error: any) {
        console.error('Error fetching table query configs:', error);
        
        // Return a fallback structure if the API fails
        return {
          table_id: tableId,
          table_name: tableName || 'Unknown Table',
          description: 'Unable to load table information',
          total_query_configs: 0,
          connected_query_configs: [],
          available_query_configs: []
        };
      }
    },
    enabled: !!tableId && tableId.length > 0,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1, // Only retry once to avoid excessive requests
  });
}

export function useConnectedQueryConfigs(tableId: string) {
  return useQuery({
    queryKey: queryKeys.connectedConfigs(tableId),
    queryFn: async (): Promise<QueryConfig[]> => {
      const response = await apiClient.get<QueryConfig[]>(
        QUERY_CONFIG_ENDPOINTS.GET_CONNECTED_CONFIGS(tableId)
      );
      return response;
    },
    enabled: !!tableId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useAddQueryConfigToTable(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (queryId: string) => {
      const response = await apiClient.post(
        QUERY_CONFIG_ENDPOINTS.ADD_CONFIG_TO_TABLE(tableId, queryId)
      );
      return response;
    },
    onSuccess: () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.tableQueryConfigs(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.connectedConfigs(tableId) });
      
      toast.success('Query configuration connected successfully');
    },
    onError: (error: any) => {
      console.error('Error adding query config to table:', error);
      toast.error(`Failed to connect query configuration: ${error.message || 'Unknown error'}`);
    },
  });
}

export function useRemoveQueryConfigFromTable(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (queryId: string) => {
      const response = await apiClient.delete(
        QUERY_CONFIG_ENDPOINTS.REMOVE_CONFIG_FROM_TABLE(tableId, queryId)
      );
      return response;
    },
    onSuccess: () => {
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.tableQueryConfigs(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.connectedConfigs(tableId) });
      
      toast.success('Query configuration disconnected successfully');
    },
    onError: (error: any) => {
      console.error('Error removing query config from table:', error);
      toast.error(`Failed to disconnect query configuration: ${error.message || 'Unknown error'}`);
    },
  });
}

export function useBulkUpdateQueryConfigConnections(tableId: string) {
  const queryClient = useQueryClient();
  const addMutation = useAddQueryConfigToTable(tableId);
  const removeMutation = useRemoveQueryConfigFromTable(tableId);
  
  return useMutation({
    mutationFn: async ({ 
      toAdd, 
      toRemove 
    }: { 
      toAdd: string[]; 
      toRemove: string[]; 
    }) => {
      // Execute all operations in parallel
      const operations = [
        ...toAdd.map(queryId => addMutation.mutateAsync(queryId)),
        ...toRemove.map(queryId => removeMutation.mutateAsync(queryId))
      ];
      
      await Promise.all(operations);
    },
    onSuccess: () => {
      // Invalidate all related queries
      queryClient.invalidateQueries({ queryKey: queryKeys.tableQueryConfigs(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.connectedConfigs(tableId) });
      
      toast.success('Query configuration connections updated successfully');
    },
    onError: (error: any) => {
      console.error('Error updating query config connections:', error);
      toast.error(`Failed to update connections: ${error.message || 'Unknown error'}`);
    },
  });
}
