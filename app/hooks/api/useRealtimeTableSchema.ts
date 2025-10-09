import { useState, useCallback, useEffect, useRef } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { toast } from 'sonner';
import { usePatchTableSchema } from './useTableSchema';
import { convertUIToAPIType, convertAPIToUIType } from '../../lib/api/tables';

// UI Field interface
export interface UIField {
  id: string;
  name: string;
  type: 'text' | 'email' | 'number' | 'select' | 'date' | 'boolean' | 'url';
  label: string;
  required: boolean;
  showIcon: boolean;
  sortable: boolean;
  filterable: boolean;
  width: number;
  options?: Array<{ value: string; label: string }>;
}

// Table row data interface
export interface TableRowData {
  id: string;
  [key: string]: any;
}

// Hook for real-time table schema management with optimistic updates
export function useRealtimeTableSchema(tableId: string) {
  const patchTableSchema = usePatchTableSchema();
  
  // Local state for immediate UI updates
  const [localFields, setLocalFields] = useState<UIField[]>([]);
  const [localRows, setLocalRows] = useState<TableRowData[]>([
    { id: 'row_1' }
  ]);
  const [tableName, setTableName] = useState('Untitled Database');
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'synced' | 'syncing' | 'error'>('synced');
  
  // Track pending changes to avoid unnecessary API calls
  const pendingChangesRef = useRef<Set<string>>(new Set());
  const lastSyncedVersionRef = useRef<number>(0);

  // Debounced sync function - automatically saves changes after 500ms of inactivity
  const debouncedSync = useDebouncedCallback(
    async (changes: Record<string, any>) => {
      if (Object.keys(changes).length === 0) return;
      
      try {
        setSyncStatus('syncing');
        
        // Convert UI changes to API format
        const apiChanges = {
          ...changes,
          version: lastSyncedVersionRef.current + 1
        };
        
        // Optimistic update - assume success
        const response = await patchTableSchema.mutateAsync({
          tableId,
          data: apiChanges,
          expectedVersion: lastSyncedVersionRef.current
        });
        
        // Update version on success
        lastSyncedVersionRef.current = response.version;
        setSyncStatus('synced');
        
        // Clear pending changes
        pendingChangesRef.current.clear();
        
      } catch (error: any) {
        setSyncStatus('error');
        
        // Handle version conflicts
        if (error.error_code === 'version_conflict') {
          toast.error('Table was modified by another user. Refreshing...');
          // TODO: Implement conflict resolution
          window.location.reload();
        } else {
          toast.error('Failed to sync changes. Retrying...');
          // Retry after a delay
          setTimeout(() => {
            debouncedSync(changes);
          }, 2000);
        }
      }
    },
    500 // 500ms debounce
  );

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

  // Real-time field management with automatic sync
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
      ...(type === 'select' && { options: [] })
    };

    // Optimistic update - update UI immediately
    setLocalFields(prev => [...prev, newField]);
    setLocalRows(prev => prev.map(row => ({
      ...row,
      [fieldName]: getDefaultValue(type)
    })));

    // Track change and sync
    const changes = {
      fields: {
        ...Object.fromEntries(localFields.map(f => [f.name, {
          type: convertUIToAPIType(f.type),
          required: f.required,
          display_name: f.label,
          max_length: null,
          min_value: null,
          max_value: null,
          indexed: false,
          validation_rules: null,
          added_at: null,
          added_by: null
        }])),
        [fieldName]: {
          type: convertUIToAPIType(type),
          required: false,
          display_name: fieldLabel,
          max_length: null,
          min_value: null,
          max_value: null,
          indexed: false,
          validation_rules: null,
          added_at: null,
          added_by: null
        }
      },
      ui: {
        display_order: [...localFields.map(f => f.name), fieldName],
        column_widths: {
          ...Object.fromEntries(localFields.map(f => [f.name, f.width])),
          [fieldName]: 200
        }
      }
    };

    pendingChangesRef.current.add('addField');
    debouncedSync(changes);
  }, [localFields, generateFieldName, getDefaultValue, debouncedSync]);

  const removeField = useCallback((fieldId: string) => {
    if (localFields.length <= 1) return;

    // Optimistic update - update UI immediately
    setLocalFields(prev => prev.filter(field => field.id !== fieldId));
    setLocalRows(prev => prev.map(row => {
      const { [fieldId]: removed, ...rest } = row;
      return { ...rest, id: row.id };
    }));

    // Track change and sync
    const remainingFields = localFields.filter(f => f.id !== fieldId);
    const changes = {
      fields: Object.fromEntries(remainingFields.map(f => [f.name, {
        type: convertUIToAPIType(f.type),
        required: f.required,
        display_name: f.label,
        max_length: null,
        min_value: null,
        max_value: null,
        indexed: false,
        validation_rules: null,
        added_at: null,
        added_by: null
      }])),
      ui: {
        display_order: remainingFields.map(f => f.name),
        column_widths: Object.fromEntries(remainingFields.map(f => [f.name, f.width]))
      }
    };

    pendingChangesRef.current.add('removeField');
    debouncedSync(changes);
  }, [localFields, debouncedSync]);

  const updateFieldProperty = useCallback((fieldId: string, property: keyof UIField, value: any) => {
    // Optimistic update - update UI immediately
    setLocalFields(prev => prev.map(field =>
      field.id === fieldId ? { ...field, [property]: value } : field
    ));

    // Track change and sync
    const updatedFields = localFields.map(field =>
      field.id === fieldId ? { ...field, [property]: value } : field
    );

    const changes = {
      fields: Object.fromEntries(updatedFields.map(f => [f.name, {
        type: convertUIToAPIType(f.type),
        required: f.required,
        display_name: f.label,
        max_length: null,
        min_value: null,
        max_value: null,
        indexed: false,
        validation_rules: null,
        added_at: null,
        added_by: null
      }])),
      ui: {
        display_order: updatedFields.map(f => f.name),
        column_widths: Object.fromEntries(updatedFields.map(f => [f.name, f.width]))
      }
    };

    pendingChangesRef.current.add('updateField');
    debouncedSync(changes);
  }, [localFields, debouncedSync]);

  // Real-time row management
  const addRow = useCallback(() => {
    const newRowId = `row_${Date.now()}`;
    const newRow: TableRowData = { id: newRowId };
    
    localFields.forEach(field => {
      newRow[field.name] = getDefaultValue(field.type);
    });
    
    // Optimistic update - update UI immediately
    setLocalRows(prev => [...prev, newRow]);
    
    // Note: Row data changes might be handled by a separate hook for data operations
    // This hook focuses on schema changes
  }, [localFields, getDefaultValue]);

  const removeRow = useCallback((rowId: string) => {
    // Optimistic update - update UI immediately
    setLocalRows(prev => prev.filter(row => row.id !== rowId));
    
    // Note: Row data changes might be handled by a separate hook for data operations
  }, []);

  const updateCellValue = useCallback((rowId: string, fieldName: string, value: any) => {
    // Optimistic update - update UI immediately
    setLocalRows(prev => prev.map(row =>
      row.id === rowId ? { ...row, [fieldName]: value } : row
    ));
    
    // Note: Row data changes might be handled by a separate hook for data operations
  }, []);

  // Real-time table name updates
  const updateTableName = useCallback((newName: string) => {
    setTableName(newName);
    
    // Track change and sync
    const changes = {
      table_name: newName,
      description: `Table for ${newName}`
    };

    pendingChangesRef.current.add('updateTableName');
    debouncedSync(changes);
  }, [debouncedSync]);

  // Sync status indicator
  const getSyncStatusMessage = useCallback(() => {
    switch (syncStatus) {
      case 'synced':
        return 'All changes saved';
      case 'syncing':
        return 'Saving changes...';
      case 'error':
        return 'Sync error - retrying...';
      default:
        return '';
    }
  }, [syncStatus]);

  const getSyncStatusColor = useCallback(() => {
    switch (syncStatus) {
      case 'synced':
        return 'text-green-600';
      case 'syncing':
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
    
    // Field management (with real-time sync)
    addField,
    removeField,
    updateFieldProperty,
    
    // Row management
    addRow,
    removeRow,
    updateCellValue,
    
    // Utilities
    generateFieldName,
    getDefaultValue,
    
    // Sync info
    hasPendingChanges: pendingChangesRef.current.size > 0,
    lastSyncedVersion: lastSyncedVersionRef.current
  };
}
