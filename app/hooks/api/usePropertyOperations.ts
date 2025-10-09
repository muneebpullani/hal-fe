import { useMutation, useQueryClient } from '@tanstack/react-query';
import { TablesAPI } from '../../lib/api/tables-unified';
import { queryKeys } from '../../lib/api/query-config';
import { tableKeys } from './useTables';
import { toast } from 'sonner';
import type {
  PropertyCreate,
  PropertyUpdate,
  PropertyPatch,
  TableSchemaPatch,
} from '../../lib/api/property-types';

// Add Property Hook
export function useAddProperty(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: PropertyCreate) => TablesAPI.properties.add(tableId, data),
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: tableKeys.schema(tableId) });
      
      // Snapshot the previous value
      const previousSchema = queryClient.getQueryData(tableKeys.schema(tableId));
      
      // Optimistically add the property to schema
      queryClient.setQueryData(tableKeys.schema(tableId), (old: any) => {
        if (!old) return old;
        
        return {
          ...old,
          properties: {
            ...old.properties,
            [variables.property_name]: variables.property_config
          }
        };
      });
      
      return { previousSchema };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousSchema) {
        queryClient.setQueryData(tableKeys.schema(tableId), context.previousSchema);
      }
      toast.error(`Failed to add property '${variables.property_name}': ${err.message || 'Unknown error'}`);
    },
    onSuccess: (response, variables) => {
      toast.success(`Property '${variables.property_name}' added successfully`);
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: tableKeys.schema(tableId) });
      queryClient.invalidateQueries({ queryKey: tableKeys.schemas() });
    },
  });
}

// Update Property Hook (Full Update)
export function useUpdateProperty(tableId: string, propertyName: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: PropertyUpdate) => TablesAPI.properties.update(tableId, propertyName, data),
    onSuccess: () => {
      // Invalidate table schema to refresh property list
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.all });
      
      toast.success(`Property '${propertyName}' updated successfully`);
    },
    onError: (error: any) => {
      toast.error(`Failed to update property: ${error.message || 'Unknown error'}`);
    },
  });
}

// Patch Property Hook (Partial Update)
export function usePatchProperty(tableId: string, propertyName: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: PropertyPatch) => TablesAPI.properties.patch(tableId, propertyName, data),
    onSuccess: () => {
      // Invalidate table schema to refresh property list
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.all });
      
      toast.success(`Property '${propertyName}' patched successfully`);
    },
    onError: (error: any) => {
      toast.error(`Failed to patch property: ${error.message || 'Unknown error'}`);
    },
  });
}

// Delete Property Hook
export function useDeleteProperty(tableId: string, propertyName: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: () => TablesAPI.properties.delete(tableId, propertyName),
    onSuccess: () => {
      // Invalidate table schema to refresh property list
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.all });
      
      // Also invalidate table data since property deletion affects data
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.data.all(tableId) });
      
      toast.success(`Property '${propertyName}' deleted successfully`);
    },
    onError: (error: any) => {
      toast.error(`Failed to delete property: ${error.message || 'Unknown error'}`);
    },
  });
}

// Bulk Property Operations Hook
export function useBulkPropertyOperations(tableId: string) {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: (data: TableSchemaPatch) => TablesAPI.properties.bulkOperations(tableId, data),
    onMutate: async (variables) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: tableKeys.schema(tableId) });
      await queryClient.cancelQueries({ queryKey: tableKeys.data(tableId) });
      
      // Snapshot the previous values
      const previousSchema = queryClient.getQueryData(tableKeys.schema(tableId));
      
      // Optimistically update the schema
      queryClient.setQueryData(tableKeys.schema(tableId), (old: any) => {
        if (!old?.properties) return old;
        
        let newProperties = { ...old.properties };
        
        // Add new properties
        if (variables.properties_to_add) {
          newProperties = { ...newProperties, ...variables.properties_to_add };
        }
        
        // Update existing properties
        if (variables.properties_to_update) {
          Object.keys(variables.properties_to_update).forEach(propName => {
            newProperties[propName] = {
              ...newProperties[propName],
              ...variables.properties_to_update![propName]
            };
          });
        }
        
        // Remove properties
        if (variables.properties_to_remove) {
          variables.properties_to_remove.forEach(propName => {
            delete newProperties[propName];
          });
        }
        
        return {
          ...old,
          properties: newProperties
        };
      });
      
      // Optimistically update all table data queries
      queryClient.setQueriesData(
        { queryKey: tableKeys.data(tableId) },
        (old: any) => {
          if (!old?.rows) return old;
          
          return {
            ...old,
            rows: old.rows.map((row: any) => {
              const newRow = { ...row };
              
              // Remove properties that were deleted
              if (variables.properties_to_remove) {
                variables.properties_to_remove.forEach(propName => {
                  delete newRow[propName];
                });
              }
              
              return newRow;
            })
          };
        }
      );
      
      return { previousSchema };
    },
    onError: (err, variables, context) => {
      // Rollback on error
      if (context?.previousSchema) {
        queryClient.setQueryData(tableKeys.schema(tableId), context.previousSchema);
      }
      toast.error(`Failed to perform bulk operations: ${err.message || 'Unknown error'}`);
    },
    onSuccess: () => {
      toast.success('Bulk property operations completed successfully');
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: tableKeys.schema(tableId) });
      queryClient.invalidateQueries({ queryKey: tableKeys.schemas() });
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
    },
  });
}

// Convenience hook that combines all property operations
export function usePropertyOperations(tableId: string) {
  const addProperty = useAddProperty(tableId);
  const bulkOperations = useBulkPropertyOperations(tableId);
  const queryClient = useQueryClient();

  // Create dynamic mutations for patch and delete operations
  const patchPropertyMutation = useMutation({
    mutationFn: ({ propertyName, data }: { propertyName: string; data: PropertyPatch }) => 
      TablesAPI.properties.patch(tableId, propertyName, data),
    onMutate: async ({ propertyName, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: tableKeys.schema(tableId) });
      
      // Snapshot the previous value
      const previousSchema = queryClient.getQueryData(tableKeys.schema(tableId));
      
      // Optimistically update the schema
      queryClient.setQueryData(tableKeys.schema(tableId), (old: any) => {
        if (!old?.properties) return old;
        
        return {
          ...old,
          properties: {
            ...old.properties,
            [propertyName]: {
              ...old.properties[propertyName],
              ...data
            }
          }
        };
      });
      
      return { previousSchema };
    },
    onError: (err, { propertyName }, context) => {
      // Rollback on error
      if (context?.previousSchema) {
        queryClient.setQueryData(tableKeys.schema(tableId), context.previousSchema);
      }
      toast.error(`Failed to update property '${propertyName}': ${err.message || 'Unknown error'}`);
    },
    onSuccess: (_, { propertyName }) => {
      toast.success(`Property '${propertyName}' updated successfully`);
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: tableKeys.schema(tableId) });
      queryClient.invalidateQueries({ queryKey: tableKeys.schemas() });
    },
  });

  const renamePropertyMutation = useMutation({
    mutationFn: ({ propertyName, displayName }: { propertyName: string; displayName: string }) => 
      TablesAPI.properties.rename(tableId, propertyName, displayName),
    onMutate: async ({ propertyName, displayName }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: tableKeys.schema(tableId) });
      await queryClient.cancelQueries({ queryKey: tableKeys.data(tableId) });
      
      // Snapshot the previous values
      const previousSchema = queryClient.getQueryData(tableKeys.schema(tableId));
      
      // Optimistically rename the property in schema
      queryClient.setQueryData(tableKeys.schema(tableId), (old: any) => {
        if (!old?.properties) return old;
        
        const propertyToRename = old.properties[propertyName];
        if (!propertyToRename) return old;
        
        // Update the display_name of the property
        return {
          ...old,
          properties: {
            ...old.properties,
            [propertyName]: {
              ...propertyToRename,
              display_name: displayName
            }
          }
        };
      });
      
      // Note: We don't need to update data cache since we're only changing display_name
      // The property name stays the same, only the display name changes
      
      return { previousSchema };
    },
    onError: (err, { propertyName }, context) => {
      // Rollback on error
      if (context?.previousSchema) {
        queryClient.setQueryData(tableKeys.schema(tableId), context.previousSchema);
      }
      toast.error(`Failed to rename property '${propertyName}': ${err.message || 'Unknown error'}`);
    },
    onSuccess: (response, { propertyName, displayName }) => {
      // Update the cache with the server response to ensure consistency
      queryClient.setQueryData(tableKeys.schema(tableId), (old: any) => {
        if (!old?.properties) return old;
        
        const propertyToRename = old.properties[propertyName];
        if (!propertyToRename) return old;
        
        return {
          ...old,
          properties: {
            ...old.properties,
            [propertyName]: {
              ...propertyToRename,
              display_name: displayName
            }
          }
        };
      });
      
      toast.success(`Property '${propertyName}' renamed to '${displayName}' successfully`);
    },
    onSettled: (data, error, variables) => {
      // Only invalidate if there was an error, otherwise the onSuccess already updated the cache
      if (error) {
        queryClient.invalidateQueries({ queryKey: tableKeys.schema(tableId) });
        queryClient.invalidateQueries({ queryKey: tableKeys.schemas() });
        queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
      }
    },
  });

  const deletePropertyMutation = useMutation({
    mutationFn: ({ propertyName }: { propertyName: string }) => 
      TablesAPI.properties.delete(tableId, propertyName),
    onMutate: async ({ propertyName }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: tableKeys.schema(tableId) });
      await queryClient.cancelQueries({ queryKey: tableKeys.data(tableId) });
      
      // Snapshot the previous values
      const previousSchema = queryClient.getQueryData(tableKeys.schema(tableId));
      
      // Optimistically remove the property from schema
      queryClient.setQueryData(tableKeys.schema(tableId), (old: any) => {
        if (!old?.properties) return old;
        
        const newProperties = { ...old.properties };
        delete newProperties[propertyName];
        
        return {
          ...old,
          properties: newProperties
        };
      });
      
      // Optimistically remove the property from all table data queries
      queryClient.setQueriesData(
        { queryKey: tableKeys.data(tableId) },
        (old: any) => {
          if (!old?.rows) return old;
          
          return {
            ...old,
            rows: old.rows.map((row: any) => {
              const newRow = { ...row };
              delete newRow[propertyName];
              return newRow;
            })
          };
        }
      );
      
      return { previousSchema };
    },
    onError: (err, { propertyName }, context) => {
      // Rollback on error
      if (context?.previousSchema) {
        queryClient.setQueryData(tableKeys.schema(tableId), context.previousSchema);
      }
      toast.error(`Failed to delete property '${propertyName}': ${err.message || 'Unknown error'}`);
    },
    onSuccess: (_, { propertyName }) => {
      toast.success(`Property '${propertyName}' deleted successfully`);
    },
    onSettled: () => {
      // Always refetch after error or success
      queryClient.invalidateQueries({ queryKey: tableKeys.schema(tableId) });
      queryClient.invalidateQueries({ queryKey: tableKeys.schemas() });
      queryClient.invalidateQueries({ queryKey: tableKeys.data(tableId) });
    },
  });

  return {
    // Individual operations
    addProperty: (data: PropertyCreate) => addProperty.mutate(data),
    patchProperty: (propertyName: string, data: PropertyPatch) => 
      patchPropertyMutation.mutate({ propertyName, data }),
    renameProperty: (propertyName: string, displayName: string) => 
      renamePropertyMutation.mutate({ propertyName, displayName }),
    deleteProperty: (propertyName: string) => 
      deletePropertyMutation.mutate({ propertyName }),
    bulkOperations: (data: TableSchemaPatch) => bulkOperations.mutate(data),
    
    // Loading states
    isAdding: addProperty.isPending,
    isPatching: patchPropertyMutation.isPending,
    isRenaming: renamePropertyMutation.isPending,
    isDeleting: deletePropertyMutation.isPending,
    isBulkOperating: bulkOperations.isPending,
    
    // Individual mutations for advanced usage
    addPropertyMutation: addProperty,
    patchPropertyMutation,
    renamePropertyMutation,
    deletePropertyMutation,
    bulkOperationsMutation: bulkOperations,
  };
}
