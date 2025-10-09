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

// Hook for real-time table schema management with automatic column name updates
export function useRealtimeColumnUpdates(tableId: string) {
  const patchTableSchema = usePatchTableSchema();
  
  // Local state for immediate UI updates
  const [localFields, setLocalFields] = useState<UIField[]>([]);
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
        
        // Show success feedback for column name changes
        if (changes.fields) {
          toast.success('Column updated successfully');
        }
        
      } catch (error: any) {
        setSyncStatus('error');
        
        // Handle version conflicts
        if (error.error_code === 'version_conflict') {
          toast.error('Table was modified by another user. Refreshing...');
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

  // Real-time column name update with automatic schema sync
  const updateColumnName = useCallback((fieldId: string, newName: string) => {
    // Optimistic update - update UI immediately
    setLocalFields(prev => prev.map(field =>
      field.id === fieldId ? { ...field, label: newName } : field
    ));

    // Track change and sync to backend
    const changes = {
      fields: Object.fromEntries(
        localFields.map(field => [
          field.name,
          {
            type: convertUIToAPIType(field.type),
            required: field.required,
            display_name: field.id === fieldId ? newName : field.label, // Update display_name for the changed field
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

    pendingChangesRef.current.add('updateColumnName');
    debouncedSync(changes);
  }, [localFields, debouncedSync]);

  // Real-time field property updates
  const updateFieldProperty = useCallback((fieldId: string, property: keyof UIField, value: any) => {
    // Optimistic update - update UI immediately
    setLocalFields(prev => prev.map(field =>
      field.id === fieldId ? { ...field, [property]: value } : field
    ));

    // Track change and sync to backend
    const updatedFields = localFields.map(field =>
      field.id === fieldId ? { ...field, [property]: value } : field
    );

    const changes = {
      fields: Object.fromEntries(
        updatedFields.map(field => [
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
      )
    };

    pendingChangesRef.current.add('updateFieldProperty');
    debouncedSync(changes);
  }, [localFields, debouncedSync]);

  // Real-time field type changes
  const updateFieldType = useCallback((fieldId: string, newType: UIField['type']) => {
    // Optimistic update - update UI immediately
    setLocalFields(prev => prev.map(field =>
      field.id === fieldId ? { ...field, type: newType } : field
    ));

    // Track change and sync to backend
    const updatedFields = localFields.map(field =>
      field.id === fieldId ? { ...field, type: newType } : field
    );

    const changes = {
      fields: Object.fromEntries(
        updatedFields.map(field => [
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
      )
    };

    pendingChangesRef.current.add('updateFieldType');
    debouncedSync(changes);
  }, [localFields, debouncedSync]);

  // Real-time field requirement changes
  const updateFieldRequired = useCallback((fieldId: string, required: boolean) => {
    // Optimistic update - update UI immediately
    setLocalFields(prev => prev.map(field =>
      field.id === fieldId ? { ...field, required } : field
    ));

    // Track change and sync to backend
    const updatedFields = localFields.map(field =>
      field.id === fieldId ? { ...field, required } : field
    );

    const changes = {
      fields: Object.fromEntries(
        updatedFields.map(field => [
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
      )
    };

    pendingChangesRef.current.add('updateFieldRequired');
    debouncedSync(changes);
  }, [localFields, debouncedSync]);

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
    fields: localFields,
    setLocalFields,
    syncStatus,
    getSyncStatusMessage,
    getSyncStatusColor,
    
    // Real-time field updates
    updateColumnName,
    updateFieldProperty,
    updateFieldType,
    updateFieldRequired,
    
    // Sync info
    hasPendingChanges: pendingChangesRef.current.size > 0,
    lastSyncedVersion: lastSyncedVersionRef.current
  };
}
