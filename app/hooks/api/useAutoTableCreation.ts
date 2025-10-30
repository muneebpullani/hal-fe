import { useState, useCallback, useEffect, useRef } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { toast } from 'sonner';
import { useCreateTable, usePatchTableSchema } from './useTableSchema';
import { FIELD_TYPE_MAP, API_FIELD_TYPE_MAP } from '../../lib/api/tables';

// UI Field interface (matches EditableDataTable expectations)
export interface UIField {
  id: string;
  name: string;
  type: 'text' | 'email' | 'number' | 'select' | 'date' | 'boolean' | 'url';
  label: string;
  required: boolean;
  showIcon?: boolean;
  sortable?: boolean;
  filterable?: boolean;
  width: number;
  options?: string[]; // Matches EditableDataTable interface
}

// Helper to convert UI type to API type
const convertUIToAPIType = (uiType: UIField['type']): string => {
  return FIELD_TYPE_MAP[uiType] || 'string';
};

// Helper to convert API type to UI type
const convertAPIToUIType = (apiType: string): UIField['type'] => {
  return API_FIELD_TYPE_MAP[apiType as keyof typeof API_FIELD_TYPE_MAP] || 'text';
};

// Hook for automatic table creation and real-time updates
export function useAutoTableCreation() {
  const createTableMutation = useCreateTable();
  const patchTableSchema = usePatchTableSchema();
  
  // Local state for immediate UI updates
  const [localFields, setLocalFields] = useState<UIField[]>([]);
  const [localRows, setLocalRows] = useState<TableRowData[]>([
    { id: 'row_1' }
  ]);
  const [tableName, setTableNameState] = useState('Untitled Database');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'error' | 'creating'>('synced');
  
  // Track table creation state
  const [tableId, setTableId] = useState<string | null>(null);
  const [isTableCreated, setIsTableCreated] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  
  // Track user interactions to determine when to create table
  const [hasUserInteracted, setHasUserInteracted] = useState(false);
  const [initialTableName] = useState('Untitled Database'); // Store initial name to detect changes
  const [hasAttemptedCreation, setHasAttemptedCreation] = useState(false); // Prevent infinite retries
  
  // Track pending changes
  const pendingChangesRef = useRef<Record<string, any>>({});
  const lastSyncedVersionRef = useRef<number>(0);
  const isMountedRef = useRef(true);

  // Auto-create table when user makes first meaningful change
  const autoCreateTable = useCallback(async () => {
    if (isTableCreated || createTableMutation.isPending || hasAttemptedCreation) {
      console.log('🚫 Skipping table creation:', {
        isTableCreated,
        isPending: createTableMutation.isPending,
        hasAttemptedCreation
      });
      return;
    }

    // Don't create table if no fields are defined
    if (localFields.length === 0) {
      console.log('🚫 Skipping table creation - no fields defined');
      return;
    }
    
    try {
      setHasAttemptedCreation(true); // Prevent retries
      setSyncStatus('creating');
      
      const payload = {
        table_name: tableName,
        description: `Table for ${tableName}`,
        properties: Object.fromEntries(
          localFields.map(field => [
            field.name,
            {
              type: convertUIToAPIType(field.type),
              required: field.required,
              display_name: field.label,
              max_length: null,
              min_value: null,
              max_value: null,
              indexed: false,
              validation_rules: null,
              added_at: null,
              added_by: null
            }
          ])
        ),
        ui: {
          display_order: localFields.map(f => f.name),
          hidden_fields: [],
          field_groups: {},
          column_widths: Object.fromEntries(
            localFields.map(field => [field.name, field.width])
          )
        },
        suggested_indexes: []
      };

      console.log('🚀 Creating table with payload:', payload);

      const response = await createTableMutation.mutateAsync(payload);
      
      console.log('📊 Table creation response:', response);
      console.log('📊 Response table_id:', response.table_id);
      
      if (!response.table_id) {
        console.error('❌ No table_id in response:', response);
        throw new Error('Table creation failed: No table_id returned');
      }
      
      setTableId(response.table_id);
      setIsTableCreated(true);
      setSyncStatus('synced');
      setHasUnsavedChanges(false);
      
      // Set the initial version from the creation response
      if (response.version) {
        lastSyncedVersionRef.current = response.version;
      }
      
      toast.success('Table created successfully!');
      
    } catch (error: any) {
      setSyncStatus('error');
      console.error('Failed to create table:', error);
      
      // Don't show error toast for validation errors, just log them
      if (error.response?.status === 422) {
        console.error('Validation error during table creation:', {
          status: error.response.status,
          data: error.response.data,
          payload: payload
        });
        toast.error('Table creation failed due to validation errors. Please check your input.');
      } else {
        console.error('Other error during table creation:', error);
        toast.error('Failed to create table. Please try again.');
      }
    }
  }, [tableName, localFields, isTableCreated, createTableMutation, hasAttemptedCreation]);

  // Debounced sync function for updates
  const debouncedSync = useDebouncedCallback(
    async (changes: Record<string, any>) => {
      if (!isMountedRef.current) {
        console.log('🚫 Component unmounted, skipping sync');
        return;
      }
      
      if (!isTableCreated || !tableId || Object.keys(changes).length === 0) {
        console.log('🚫 Skipping sync - conditions not met:', {
          isTableCreated,
          tableId,
          changesCount: Object.keys(changes).length
        });
        return;
      }
      
      try {
        setSyncStatus('syncing');
        
        const apiChanges = {
          ...changes,
          version: lastSyncedVersionRef.current + 1
        };
        
        console.log('🔄 Attempting to sync changes:', {
          tableId,
          changes: apiChanges,
          expectedVersion: lastSyncedVersionRef.current
        });
        
        const response = await patchTableSchema.mutateAsync({
          tableId: tableId,
          data: apiChanges,
          expectedVersion: lastSyncedVersionRef.current
        });
        
        lastSyncedVersionRef.current = response.version;
        setSyncStatus('synced');
        setHasUnsavedChanges(false);
        
        // Clear pending changes
        pendingChangesRef.current = {};
        
        console.log('✅ Sync successful:', response);
        
      } catch (error: any) {
        console.error('❌ Sync failed:', error);
        setSyncStatus('error');
        
        if (error.error_code === 'version_conflict') {
          toast.error('Table was modified by another user. Refreshing...');
          window.location.reload();
        } else if (error.response?.status === 404) {
          // Don't retry on 404 - table doesn't exist
          toast.error('Table not found. Please refresh the page.');
          console.error('❌ Table not found, stopping retries');
        } else {
          // Only retry for other errors, and limit retries
          const retryCount = pendingChangesRef.current.retryCount || 0;
          if (retryCount < 3) {
            toast.error(`Failed to sync changes. Retrying... (${retryCount + 1}/3)`);
            pendingChangesRef.current.retryCount = retryCount + 1;
            // Use a more controlled retry mechanism
            const retryTimeout = setTimeout(() => {
              if (isMountedRef.current) {
                debouncedSync(changes);
              }
            }, 2000 * (retryCount + 1)); // Exponential backoff
            
            // Store timeout for cleanup
            pendingChangesRef.current.retryTimeout = retryTimeout;
          } else {
            toast.error('Failed to sync changes after 3 attempts. Please refresh the page.');
            console.error('❌ Max retries reached, stopping');
            // Clear any pending retry timeout
            if (pendingChangesRef.current.retryTimeout) {
              clearTimeout(pendingChangesRef.current.retryTimeout);
              pendingChangesRef.current.retryTimeout = null;
            }
          }
        }
      }
    },
    1000 // 1 second debounce (less aggressive)
  );

  // Auto-create table when user makes meaningful interactions
  useEffect(() => {
    // Only create table if user has interacted AND we have meaningful content AND we haven't already attempted creation
    const shouldCreateTable = hasUserInteracted && 
      !isTableCreated && 
      !createTableMutation.isPending &&
      !hasAttemptedCreation &&
      localFields.length > 0 && // Require at least one field
      (
        // User has added fields (already checked above)
        localFields.length > 0 ||
        // User has changed table name from default
        tableName !== initialTableName ||
        // User has added data rows
        localRows.length > 1 || // More than just the default empty row
        localRows.some(row => Object.keys(row).length > 1) // Row has actual data
      );

    if (shouldCreateTable) {
      console.log('🎯 User interaction detected, creating table:', {
        hasUserInteracted,
        fieldsCount: localFields.length,
        tableNameChanged: tableName !== initialTableName,
        rowsCount: localRows.length,
        hasDataRows: localRows.some(row => Object.keys(row).length > 1),
        hasAttemptedCreation
      });
      autoCreateTable();
    }
  }, [
    hasUserInteracted, 
    localFields.length, 
    tableName, 
    initialTableName, 
    localRows.length, 
    isTableCreated, 
    createTableMutation.isPending,
    hasAttemptedCreation
    // Removed autoCreateTable from dependencies to prevent infinite loop
  ]);

  // Cleanup effect
  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      // Clear any pending retry timeout
      if (pendingChangesRef.current.retryTimeout) {
        clearTimeout(pendingChangesRef.current.retryTimeout);
        pendingChangesRef.current.retryTimeout = null;
      }
    };
  }, []);

  // Helper function to generate field names
  const generateFieldName = useCallback((type: UIField['type']) => {
    const typeCount = localFields.filter(f => f.type === type).length + 1;
    return `${type}_${typeCount}`;
  }, [localFields]);

  // Helper function to get default value for field types
  const getDefaultValue = useCallback((type: UIField['type']) => {
    switch (type) {
      case 'text':
      case 'email':
      case 'url':
        return '';
      case 'number':
        return 0;
      case 'boolean':
        return false;
      case 'date':
        return '';
      case 'select':
        return '';
      default:
        return '';
    }
  }, []);

  // Real-time field management with automatic table creation/updates
  const addField = useCallback((type: UIField['type']) => {
    const fieldName = generateFieldName(type);
    const fieldLabel = `${type.charAt(0).toUpperCase() + type.slice(1)} Field`;

    const newField: UIField = {
      id: fieldName,
      name: fieldName,
      type,
      label: fieldLabel,
      required: false,
      showIcon: true,
      sortable: true,
      filterable: true,
      width: 200,
      ...(type === 'select' && { options: [] }) // string[] format
    };

    // Track user interaction - adding a field is meaningful interaction
    setHasUserInteracted(true);

    // Optimistic update - update UI immediately
    setLocalFields(prev => [...prev, newField]);
    setLocalRows(prev => prev.map(row => ({
      ...row,
      [fieldName]: getDefaultValue(type)
    })));

    setHasUnsavedChanges(true);

    // If table exists, sync the change
    if (isTableCreated) {
      const changes = {
        fields_to_add: Object.fromEntries(
          [newField].map(field => [
            field.name,
            {
              type: convertUIToAPIType(field.type),
              required: field.required,
              display_name: field.label,
              max_length: null,
              min_value: null,
              max_value: null,
              indexed: false,
              validation_rules: null,
              added_at: null,
              added_by: null
            }
          ])
        ),
        ui: {
          display_order: [...localFields.map(f => f.name), fieldName],
          column_widths: {
            ...Object.fromEntries(localFields.map(f => [f.name, f.width])),
            [fieldName]: 200
          }
        }
      };

      pendingChangesRef.current = { ...pendingChangesRef.current, ...changes };
      debouncedSync(changes);
    }
  }, [generateFieldName, getDefaultValue, isTableCreated, debouncedSync]);

  // Real-time table name updates
  const updateTableName = useCallback((newName: string) => {
    // Update local state directly using the actual state setter
    setTableNameState(newName);
    setHasUnsavedChanges(true);
    
    // Track user interaction when name changes from default
    if (newName !== initialTableName) {
      setHasUserInteracted(true);
    }

    // If table exists, sync the change
    if (isTableCreated) {
      const changes = {
        table_name: newName,
        description: `Table for ${newName}`
      };

      pendingChangesRef.current = { ...pendingChangesRef.current, ...changes };
      debouncedSync(changes);
    }
  }, [isTableCreated, debouncedSync, initialTableName]);

  // Real-time field property updates
  const updateFieldProperty = useCallback((fieldId: string, property: keyof UIField, value: any) => {
    // Track user interaction - modifying field properties is meaningful interaction
    setHasUserInteracted(true);
    
    // Optimistic update - update UI immediately and get updated fields
    let updatedFields: UIField[] = [];
    setLocalFields(prev => {
      updatedFields = prev.map(field =>
        field.id === fieldId ? { ...field, [property]: value } : field
      );
      return updatedFields;
    });

    setHasUnsavedChanges(true);

    // If table exists, sync the change
    if (isTableCreated && tableId) {
      const changes = {
        fields_to_update: Object.fromEntries(
          updatedFields.map(field => [
            field.name,
            {
              type: convertUIToAPIType(field.type),
              required: field.required,
              display_name: field.label, // This maps label to display_name for backend
              max_length: null,
              min_value: null,
              max_value: null,
              indexed: false,
              validation_rules: null,
              added_at: null,
              added_by: null
            }
          ])
        )
      };

      console.log('🔄 Syncing field property change:', {
        fieldId,
        property,
        value,
        tableId,
        isTableCreated,
        changes: changes.fields_to_update,
        updatedFields: updatedFields.map(f => ({ id: f.id, name: f.name, label: f.label }))
      });

      pendingChangesRef.current = { ...pendingChangesRef.current, ...changes };
      debouncedSync(changes);
    } else if (isTableCreated && !tableId) {
      console.error('❌ Table marked as created but no tableId:', { isTableCreated, tableId });
      toast.error('Table creation incomplete. Please refresh the page.');
    } else {
      console.log('🚫 Not syncing - table not created yet:', { isTableCreated, tableId });
    }
  }, [isTableCreated, tableId, debouncedSync, initialTableName]);

  // Row management functions
  const addRow = useCallback(() => {
    // Track user interaction - adding rows is meaningful interaction
    setHasUserInteracted(true);
    
    const newRowId = `row_${Date.now()}`;
    const newRow: TableRowData = { id: newRowId };
    
    localFields.forEach(field => {
      newRow[field.name] = getDefaultValue(field.type);
    });
    
    setLocalRows(prev => [...prev, newRow]);
  }, [localFields, getDefaultValue]);

  const removeRow = useCallback((rowId: string) => {
    setLocalRows(prev => prev.filter(row => row.id !== rowId));
  }, []);

  const updateCellValue = useCallback((rowId: string, fieldName: string, value: any) => {
    // Track user interaction - modifying cell data is meaningful interaction
    setHasUserInteracted(true);
    
    setLocalRows(prev => prev.map(row =>
      row.id === rowId ? { ...row, [fieldName]: value } : row
    ));
  }, []);

  // Sync status indicator
  const getSyncStatusMessage = useCallback(() => {
    switch (syncStatus) {
      case 'synced':
        return isTableCreated ? 'All changes saved' : 
               hasUserInteracted ? 'Ready to create table' : 'Start editing to create table';
      case 'syncing':
        return 'Saving changes...';
      case 'creating':
        return 'Creating table...';
      case 'error':
        return 'Sync error - retrying...';
      default:
        return '';
    }
  }, [syncStatus, isTableCreated, hasUserInteracted]);

  const getSyncStatusColor = useCallback(() => {
    switch (syncStatus) {
      case 'synced':
        return 'text-green-600';
      case 'syncing':
      case 'creating':
        return 'text-blue-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  }, [syncStatus]);

  return {
    // State
    tableName,
    setTableName: updateTableName,
    isEditingTitle,
    setIsEditingTitle,
    fields: localFields,
    rows: localRows,
    syncStatus,
    getSyncStatusMessage,
    getSyncStatusColor,
    tableId,
    isTableCreated,
    hasUnsavedChanges,
    
    // Field management (with auto-creation and real-time sync)
    addField,
    removeField: (fieldId: string) => {
      setLocalFields(prev => prev.filter(field => field.id !== fieldId));
      setLocalRows(prev => prev.map(row => {
        const { [fieldId]: removed, ...rest } = row;
        return { ...rest, id: row.id };
      }));
      setHasUnsavedChanges(true);
    },
    updateFieldProperty,
    
    // Row management
    addRow,
    removeRow,
    updateCellValue,
    
    // Utilities
    generateFieldName,
    getDefaultValue,
    
    // Manual controls (if needed)
    createTable: autoCreateTable,
    resetCreationAttempt: () => {
      setHasAttemptedCreation(false);
      setSyncStatus('synced');
    },
    isLoading: createTableMutation.isPending || patchTableSchema.isPending
  };
}
