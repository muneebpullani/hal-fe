import { useState, useEffect, useCallback } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { TablesAPI, type TableSchema, type UICreateTableRequest, type UpdateTableRequest, type PatchTableRequest } from '../../lib/api/tables'
import { queryKeys, invalidateQueries, optimisticUpdates } from '../../lib/api/query-config'
import { showErrorToast } from '../../lib/api/error-handling'
import { dataSourceKeys, type DataSource } from './useDataSources'

// Schema Query Hooks
export function useTableSchema(tableId: string) {
  return useQuery({
    queryKey: queryKeys.tables.schemas.detail(tableId),
    queryFn: () => TablesAPI.getTableSchema(tableId),
    enabled: !!tableId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  })
}

export function useTablesList(limit = 50, skip = 0) {
  return useQuery({
    queryKey: queryKeys.tables.schemas.list({ limit, skip }),
    queryFn: () => TablesAPI.listTables(limit, skip),
    staleTime: 2 * 60 * 1000, // 2 minutes
  })
}

// Schema Mutation Hooks
export function useCreateTable() {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: (data: UICreateTableRequest) => TablesAPI.createTable(data),
    onSuccess: (newTable) => {
      // Invalidate tables list to show the new table
      invalidateQueries.allTables()
      
      // Prefetch the new table's schema
      queryClient.prefetchQuery({
        queryKey: queryKeys.tables.schemas.detail(newTable.table_id),
        queryFn: () => TablesAPI.getTableSchema(newTable.table_id),
        staleTime: 5 * 60 * 1000
      })
    },
    onError: (error) => {
      showErrorToast(error, 'Failed to create table')
    }
  })
}

export function useUpdateTableSchema(tableId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ data, expectedVersion }: { data: UpdateTableRequest; expectedVersion?: number }) =>
      TablesAPI.updateTableSchema(tableId, data, expectedVersion),
    onMutate: async ({ data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) })
      
      // Snapshot previous value
      const previousSchema = queryClient.getQueryData<TableSchema>(queryKeys.tables.schemas.detail(tableId))
      
      // Optimistically update
      if (previousSchema) {
        optimisticUpdates.updateTableSchema(tableId, data)
      }
      
      return { previousSchema }
    },
    onError: (error, variables, context) => {
      // Rollback on error
      if (context?.previousSchema) {
        queryClient.setQueryData(queryKeys.tables.schemas.detail(tableId), context.previousSchema)
      }
      
      showErrorToast(error, 'Failed to update table schema')
    },
    onSuccess: (updatedSchema) => {
      // Update cache with server response
      queryClient.setQueryData(queryKeys.tables.schemas.detail(tableId), updatedSchema)
    },
    onSettled: () => {
      // Always refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) })
    }
  })
}

export function usePatchTableSchema(tableId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: ({ data, expectedVersion }: { data: PatchTableRequest; expectedVersion?: number }) =>
      TablesAPI.patchTableSchema(tableId, data, expectedVersion),
    onMutate: async ({ data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) })
      
      // Snapshot previous value
      const previousSchema = queryClient.getQueryData<TableSchema>(queryKeys.tables.schemas.detail(tableId))
      
      // Optimistically update based on PATCH data
      if (previousSchema) {
        const optimisticData = {
          ...previousSchema,
          ...(data.table_name && { table_name: data.table_name }),
          ...(data.description && { description: data.description }),
          ...(data.ui && { ui: { ...previousSchema.ui, ...data.ui } }),
          ...(data.fields_to_add && {
            properties: { ...previousSchema.properties, ...data.fields_to_add }
          }),
          ...(data.fields_to_update && {
            properties: Object.entries(data.fields_to_update).reduce((acc, [fieldName, updates]) => ({
              ...acc,
              [fieldName]: { ...acc[fieldName], ...updates }
            }), previousSchema.properties)
          }),
          ...(data.fields_to_remove && {
            properties: Object.fromEntries(
              Object.entries(previousSchema.properties).filter(([name]) => !data.fields_to_remove!.includes(name))
            )
          })
        }
        
        queryClient.setQueryData(queryKeys.tables.schemas.detail(tableId), optimisticData)
      }
      
      return { previousSchema }
    },
    onError: (error, variables, context) => {
      // Rollback on error
      if (context?.previousSchema) {
        queryClient.setQueryData(queryKeys.tables.schemas.detail(tableId), context.previousSchema)
      }
      
      showErrorToast(error, 'Failed to update table schema')
    },
    onSuccess: (updatedSchema) => {
      // Update cache with server response
      queryClient.setQueryData(queryKeys.tables.schemas.detail(tableId), updatedSchema)
    },
    onSettled: () => {
      // Always refetch to ensure consistency
      queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) })
    }
  })
}

export function useDeleteTable(tableId: string) {
  const queryClient = useQueryClient()
  
  return useMutation({
    mutationFn: () => TablesAPI.deleteTable(tableId),
    onMutate: async () => {
      // Cancel any outgoing refetches for affected queries
      await queryClient.cancelQueries({ queryKey: dataSourceKeys.listByType('table') })
      await queryClient.cancelQueries({ queryKey: queryKeys.tables.schemas.list({ limit: 50, skip: 0 }) })

      // Snapshot previous lists
      const previousDataSources = queryClient.getQueryData<DataSource[]>(dataSourceKeys.listByType('table'))

      // Optimistically remove the table from the table data sources list
      if (previousDataSources) {
        queryClient.setQueryData<DataSource[]>(
          dataSourceKeys.listByType('table'),
          previousDataSources.filter((ds) => ds.data_source_id !== tableId)
        )
      }

      return { previousDataSources }
    },
    onSuccess: () => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) })
      queryClient.removeQueries({ queryKey: queryKeys.tableData.all(tableId) })
      
      // Invalidate tables list
      invalidateQueries.allTables()

      // Invalidate data-sources lists so the Tables page updates
      queryClient.invalidateQueries({ queryKey: dataSourceKeys.listByType('table') })
      queryClient.invalidateQueries({ queryKey: dataSourceKeys.lists() })
    },
    onError: (error, _vars, context) => {
      // Roll back optimistic update
      if (context?.previousDataSources) {
        queryClient.setQueryData(dataSourceKeys.listByType('table'), context.previousDataSources)
      }
      showErrorToast(error, 'Failed to delete table')
    }
  })
}

// Schema Draft Management Hook
export function useSchemaDraft(tableId: string) {
  const { data: serverSchema, isLoading, error } = useTableSchema(tableId)
  const queryClient = useQueryClient()
  
  // Local draft state
  const [draftSchema, setDraftSchema] = useState<TableSchema | null>(null)
  const [isDirty, setIsDirty] = useState(false)
  
  // Initialize draft when server schema loads
  useEffect(() => {
    if (serverSchema && !draftSchema) {
      setDraftSchema(serverSchema)
      setIsDirty(false)
    }
  }, [serverSchema, draftSchema])
  
  // Update draft schema
  const updateDraft = useCallback((updates: Partial<TableSchema>) => {
    if (!draftSchema) return
    
    setDraftSchema(prev => prev ? { ...prev, ...updates } : null)
    setIsDirty(true)
  }, [draftSchema])
  
  // Update specific field in draft
  const updateField = useCallback((fieldName: string, updates: Partial<TableSchema['fields'][string]>) => {
    if (!draftSchema) return
    
    setDraftSchema(prev => {
      if (!prev) return null
      
      return {
        ...prev,
        fields: {
          ...prev.fields,
          [fieldName]: {
            ...prev.fields[fieldName],
            ...updates
          }
        }
      }
    })
    setIsDirty(true)
  }, [draftSchema])
  
  // Add new field to draft
  const addField = useCallback((fieldName: string, fieldDefinition: TableSchema['fields'][string]) => {
    if (!draftSchema) return
    
    setDraftSchema(prev => {
      if (!prev) return null
      
      return {
        ...prev,
        fields: {
          ...prev.fields,
          [fieldName]: fieldDefinition
        },
        ui: {
          ...prev.ui,
          display_order: [...prev.ui.display_order, fieldName]
        }
      }
    })
    setIsDirty(true)
  }, [draftSchema])
  
  // Remove field from draft
  const removeField = useCallback((fieldName: string) => {
    if (!draftSchema) return
    
    setDraftSchema(prev => {
      if (!prev) return null
      
      const newFields = { ...prev.fields }
      delete newFields[fieldName]
      
      return {
        ...prev,
        fields: newFields,
        ui: {
          ...prev.ui,
          display_order: prev.ui.display_order.filter(name => name !== fieldName),
          hidden_fields: prev.ui.hidden_fields.filter(name => name !== fieldName)
        }
      }
    })
    setIsDirty(true)
  }, [draftSchema])
  
  // Update UI configuration
  const updateUI = useCallback((uiUpdates: Partial<TableSchema['ui']>) => {
    if (!draftSchema) return
    
    setDraftSchema(prev => {
      if (!prev) return null
      
      return {
        ...prev,
        ui: {
          ...prev.ui,
          ...uiUpdates
        }
      }
    })
    setIsDirty(true)
  }, [draftSchema])
  
  // Reset draft to server state
  const resetDraft = useCallback(() => {
    if (serverSchema) {
      setDraftSchema(serverSchema)
      setIsDirty(false)
    }
  }, [serverSchema])
  
  // Get diff between draft and server
  const getDraftDiff = useCallback((): PatchTableRequest | null => {
    if (!draftSchema || !serverSchema || !isDirty) return null
    
    const diff: PatchTableRequest = {}
    
    // Check for field additions
    const addedFields: Record<string, TableSchema['fields'][string]> = {}
    const updatedFields: Record<string, Partial<TableSchema['fields'][string]>> = {}
    const removedFields: string[] = []
    
    // Find added and updated fields
    Object.entries(draftSchema.fields).forEach(([fieldName, fieldDef]) => {
      if (!serverSchema.fields[fieldName]) {
        addedFields[fieldName] = fieldDef
      } else {
        const serverField = serverSchema.fields[fieldName]
        const fieldDiff = Object.keys(fieldDef).some(key => 
          fieldDef[key as keyof typeof fieldDef] !== serverField[key as keyof typeof serverField]
        )
        
        if (fieldDiff) {
          updatedFields[fieldName] = fieldDef
        }
      }
    })
    
    // Find removed fields
    Object.keys(serverSchema.fields).forEach(fieldName => {
      if (!draftSchema.fields[fieldName]) {
        removedFields.push(fieldName)
      }
    })
    
    if (Object.keys(addedFields).length > 0) {
      diff.fields_to_add = addedFields
    }
    
    if (Object.keys(updatedFields).length > 0) {
      diff.fields_to_update = updatedFields
    }
    
    if (removedFields.length > 0) {
      diff.fields_to_remove = removedFields
    }
    
    // Check for UI changes
    const uiChanged = JSON.stringify(draftSchema.ui) !== JSON.stringify(serverSchema.ui)
    if (uiChanged) {
      diff.ui = draftSchema.ui
    }
    
    // Check for table name/description changes
    if (draftSchema.table_name !== serverSchema.table_name) {
      diff.table_name = draftSchema.table_name
    }
    
    if (draftSchema.description !== serverSchema.description) {
      diff.description = draftSchema.description
    }
    
    return Object.keys(diff).length > 0 ? diff : null
  }, [draftSchema, serverSchema, isDirty])
  
  return {
    // Data
    serverSchema,
    draftSchema,
    isLoading,
    error,
    
    // State
    isDirty,
    
    // Actions
    updateDraft,
    updateField,
    addField,
    removeField,
    updateUI,
    resetDraft,
    getDraftDiff
  }
}

