import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { TablesAPI } from '../../lib/api/tables-unified';
import { queryKeys } from '../../lib/api/query-config';
import { toast } from 'sonner';
import type {
  QueryTool,
  CreateQueryToolRequest,
  UpdateQueryToolRequest,
  ExecuteQueryToolRequest,
  ExecuteQueryToolResponse,
} from '../../lib/api/query-tool-types';

// Query Tools Hooks
export function useQueryTools(tableId: string) {
  return useQuery({
    queryKey: [...queryKeys.tables.schemas.detail(tableId), 'query-tools'],
    queryFn: () => TablesAPI.queryTools.list(tableId),
    enabled: !!tableId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    select: (response) => response.queries || [],
  });
}

export function useQueryTool(tableId: string, toolId: string) {
  return useQuery({
    queryKey: [...queryKeys.tables.schemas.detail(tableId), 'query-tools', toolId],
    queryFn: () => TablesAPI.queryTools.get(tableId, toolId),
    enabled: !!tableId && !!toolId,
    staleTime: 5 * 60 * 1000,
    select: (response) => response.data,
  });
}

export function useCreateQueryTool(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: CreateQueryToolRequest) => {
      console.log('🔍 DEBUG: useCreateQueryTool mutationFn called');
      console.log('🔍 DEBUG: tableId:', tableId);
      console.log('🔍 DEBUG: data:', data);
      console.log('🔍 DEBUG: About to call TablesAPI.queryTools.create');
      return TablesAPI.queryTools.create(tableId, data);
    },
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ 
        queryKey: [...queryKeys.tables.schemas.detail(tableId), 'query-tools'] 
      });
      
      // Snapshot the previous value
      const previousTools = queryClient.getQueryData(
        [...queryKeys.tables.schemas.detail(tableId), 'query-tools']
      ) as QueryTool[] | undefined;
      
      // Optimistically add the tool
      const optimisticTool: QueryTool = {
        query_id: `temp-${Date.now()}`,
        name: variables.name,
        description: variables.description,
        table_id: variables.table_id,
        query_type: variables.query_type,
        status: 'draft',
        version: 1,
        queryable_properties: variables.queryable_properties,
        returnable_properties: variables.returnable_properties,
        query_logic: {
          type: variables.query_logic.query_type,
          search_fields: variables.query_logic.search_properties,
          conditions: variables.query_logic.conditions,
          search_term: null,
          aggregation_pipeline: variables.query_logic.pipeline,
          sort: null,
          limit: null,
          skip: null,
        },
        permissions: {
          roles: variables.permissions,
          tenants: ['*'],
          users: [],
          public: variables.is_public || false,
        },
        tags: variables.tags,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        created_by: 'current-user', // This should come from auth context
        updated_by: 'current-user',
        usage_count: 0,
        last_used: null,
        input_schema: undefined,
        output_schema: undefined,
      };
      
      queryClient.setQueryData(
        [...queryKeys.tables.schemas.detail(tableId), 'query-tools'],
        (old: QueryTool[] | undefined) => {
          console.log('🔍 DEBUG: Optimistic update - old value:', old);
          console.log('🔍 DEBUG: Optimistic update - old type:', typeof old);
          console.log('🔍 DEBUG: Optimistic update - old is array:', Array.isArray(old));
          
          // Ensure we have an array to work with
          const currentTools = Array.isArray(old) ? old : [];
          console.log('🔍 DEBUG: Optimistic update - currentTools:', currentTools);
          
          const newTools = [...currentTools, optimisticTool];
          console.log('🔍 DEBUG: Optimistic update - newTools:', newTools);
          
          return newTools;
        }
      );
      
      return { previousTools };
    },
    onError: (err, variables, context) => {
      console.log('❌ DEBUG: useCreateQueryTool onError called');
      console.log('❌ DEBUG: Error:', err);
      console.log('❌ DEBUG: Variables:', variables);
      console.log('❌ DEBUG: Context:', context);
      
      // Rollback on error
      if (context?.previousTools) {
        queryClient.setQueryData(
          [...queryKeys.tables.schemas.detail(tableId), 'query-tools'],
          context.previousTools
        );
      }
      toast.error(`Failed to create query tool: ${err.message || 'Unknown error'}`);
    },
    onSuccess: (response, variables) => {
      console.log('✅ DEBUG: useCreateQueryTool onSuccess called');
      console.log('✅ DEBUG: Success response:', response);
      console.log('✅ DEBUG: Variables:', variables);
      toast.success(`Query tool '${variables.name}' created successfully`);
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ 
        queryKey: [...queryKeys.tables.schemas.detail(tableId), 'query-tools'] 
      });
    },
  });
}

export function useUpdateQueryTool(tableId: string, toolId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: UpdateQueryToolRequest) => TablesAPI.queryTools.update(tableId, toolId, data),
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ 
        queryKey: [...queryKeys.tables.schemas.detail(tableId), 'query-tools'] 
      });
      
      // Snapshot the previous value
      const previousTools = queryClient.getQueryData(
        [...queryKeys.tables.schemas.detail(tableId), 'query-tools']
      ) as QueryTool[] | undefined;
      
      // Optimistically update the tool in the list
      queryClient.setQueryData(
        [...queryKeys.tables.schemas.detail(tableId), 'query-tools'],
        (old: QueryTool[] | undefined) => {
          const currentTools = old || [];
          return currentTools.map(tool => 
            tool.query_id === toolId 
              ? { ...tool, ...variables, updated_at: new Date().toISOString() }
              : tool
          );
        }
      );
      
      return { previousTools };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousTools) {
        queryClient.setQueryData(
          [...queryKeys.tables.schemas.detail(tableId), 'query-tools'],
          context.previousTools
        );
      }
      toast.error(`Failed to update query tool: ${err.message || 'Unknown error'}`);
    },
    onSuccess: () => {
      toast.success('Query tool updated successfully');
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ 
        queryKey: [...queryKeys.tables.schemas.detail(tableId), 'query-tools'] 
      });
    },
  });
}

export function useDeleteQueryTool(tableId: string, toolId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => TablesAPI.queryTools.delete(tableId, toolId),
    onMutate: async () => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ 
        queryKey: [...queryKeys.tables.schemas.detail(tableId), 'query-tools'] 
      });
      
      // Snapshot the previous value
      const previousTools = queryClient.getQueryData(
        [...queryKeys.tables.schemas.detail(tableId), 'query-tools']
      ) as QueryTool[] | undefined;
      
      // Optimistically remove the tool
      queryClient.setQueryData(
        [...queryKeys.tables.schemas.detail(tableId), 'query-tools'],
        (old: QueryTool[] | undefined) => {
          const currentTools = old || [];
          return currentTools.filter(tool => tool.query_id !== toolId);
        }
      );
      
      return { previousTools };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousTools) {
        queryClient.setQueryData(
          [...queryKeys.tables.schemas.detail(tableId), 'query-tools'],
          context.previousTools
        );
      }
      toast.error(`Failed to delete query tool: ${err.message || 'Unknown error'}`);
    },
    onSuccess: () => {
      toast.success('Query tool deleted successfully');
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ 
        queryKey: [...queryKeys.tables.schemas.detail(tableId), 'query-tools'] 
      });
    },
  });
}

export function useExecuteQueryTool(tableId: string) {
  return useMutation({
    mutationFn: ({ toolId, data }: { toolId: string; data: ExecuteQueryToolRequest }) => 
      TablesAPI.queryTools.execute(tableId, toolId, data),
    onSuccess: (response) => {
      toast.success(`Query executed successfully! Found ${response.total} results in ${response.execution_time_ms}ms`);
    },
    onError: (error) => {
      toast.error(`Failed to execute query: ${error.message || 'Unknown error'}`);
    },
  });
}

// Convenience hook that combines all query tool operations
export function useQueryToolOperations(tableId: string) {
  const createTool = useCreateQueryTool(tableId);
  const updateTool = useUpdateQueryTool(tableId, ''); // Placeholder, actual toolId passed in mutate
  const deleteTool = useDeleteQueryTool(tableId, ''); // Placeholder, actual toolId passed in mutate
  const executeTool = useExecuteQueryTool(tableId);
  
  return {
    // Individual operations
    createTool: (data: CreateQueryToolRequest) => {
      console.log('🔍 DEBUG: toolOps.createTool called with data:', data);
      console.log('🔍 DEBUG: createTool mutation object:', createTool);
      console.log('🔍 DEBUG: About to call createTool.mutate');
      return createTool.mutate(data);
    },
    updateTool: (toolId: string, data: UpdateQueryToolRequest) => 
      updateTool.mutate({ toolId, data }),
    deleteTool: (toolId: string) => 
      deleteTool.mutate({ toolId }),
    executeTool: (toolId: string, data: ExecuteQueryToolRequest) => 
      executeTool.mutate({ toolId, data }),
    
    // Loading states
    isCreating: createTool.isPending,
    isUpdating: updateTool.isPending,
    isDeleting: deleteTool.isPending,
    isExecuting: executeTool.isPending,
    
    // Individual mutations for advanced usage
    createToolMutation: createTool,
    updateToolMutation: updateTool,
    deleteToolMutation: deleteTool,
    executeToolMutation: executeTool,
  };
}
