import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../../components/ui/card';
import { Button } from '../../../components/ui/button';
import { Badge } from '../../../components/ui/badge';
import { TableSchemaManager } from '../../../components/tables/TableSchemaManager';
import { AdvancedDataTable } from '../../../components/tables/AdvancedDataTable';
import { QueryAgentTools } from '../../../components/tables/QueryAgentTools';
import { InlineEditTitle, InlineEditDescription } from '../../../components/ui/inline-edit';
import { useCreateTable } from '../../../hooks/api/useTableSchema';
import { usePatchTableSchema } from '../../../hooks/api/useTableSchema';
import { useTableSchema } from '../../../hooks/api/useTables';
import { useTableProperties } from '../../../hooks/api/useTablesUnified';
import { FIELD_TYPE_MAP } from '../../../lib/api/tables';
import { toast } from 'sonner';
// Types are defined locally in useTables.ts to avoid import issues
import { Plus, Settings, Eye, Loader2, Upload, Bot, Check, X } from 'lucide-react';
import { ImportToCreateTableWizard } from '../../../components/import/ImportToCreateTableWizard';

// No clientLoader needed - React Query handles data fetching

// Note: HydrateFallback is only allowed on the root route in SPA mode
// Loading states are handled by the clientLoader automatically

export default function TableBuilder() {
  const { tableId } = useParams();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'schema' | 'data' | 'query'>('data');
  const [showImportToCreateWizard, setShowImportToCreateWizard] = useState(false);
  

  // Use React Query for schema management - handles caching, optimistic updates, and server sync
  const { data: currentSchema, isLoading: schemaLoading } = useTableSchema(tableId || '');
  const { data: tableProperties, isLoading: propertiesLoading } = useTableProperties(tableId || '');
  const createTableMutation = useCreateTable();
  const updateTableMutation = usePatchTableSchema(tableId || '');

  // Debug: Log when schema changes
  React.useEffect(() => {
    if (currentSchema) {
      console.log('Schema updated:', { table_name: currentSchema.table_name, version: currentSchema.version });
    }
  }, [currentSchema]);

  const isEditing = !!tableId;
  const isLoading = createTableMutation.isPending || updateTableMutation.isPending || schemaLoading;

  // Debug: Log schema data to understand the structure
  React.useEffect(() => {
    if (currentSchema || tableProperties) {
      console.log('🔍 Schema Debug:', {
        schema: currentSchema,
        properties: tableProperties,
        schemaProperties: Object.keys(currentSchema?.properties || {}),
        tablePropertiesData: tableProperties,
        fieldOrder: currentSchema?.ui?.display_order || [],
        propertiesData: currentSchema?.properties,
        ui: currentSchema?.ui
      });
    }
  }, [currentSchema, tableProperties]);

  // Function to fix missing fields in display_order
  const fixDisplayOrder = React.useCallback(() => {
    if (!tableId || !currentSchema) return;
    
    const allFieldNames = Object.keys(currentSchema.properties || {});
    const currentDisplayOrder = currentSchema.ui.display_order || [];
    const missingFields = allFieldNames.filter(fieldName => !currentDisplayOrder.includes(fieldName));
    
    if (missingFields.length > 0) {
      console.log('Fixing display_order for missing fields:', missingFields);
      
      updateTableMutation.mutate(
        { 
          data: {
            ui: {
              display_order: [...currentDisplayOrder, ...missingFields]
            }
          } as any
        },
        {
          onSuccess: (serverResponse) => {
            console.log('Display order fixed successfully');
          },
          onError: (error) => {
            console.error('Failed to fix display order:', error);
          }
        }
      );
    }
  }, [tableId, currentSchema, updateTableMutation]);

  // Fix display_order for existing fields that are missing - only run once when schema first loads
  const [hasFixedDisplayOrder, setHasFixedDisplayOrder] = React.useState(false);
  React.useEffect(() => {
    if (currentSchema && tableId && !hasFixedDisplayOrder) {
      fixDisplayOrder();
      setHasFixedDisplayOrder(true);
    }
  }, [currentSchema, tableId, fixDisplayOrder, hasFixedDisplayOrder]);

  const handleSchemaSubmit = (data: any) => {
    if (isEditing) {
      // Transform the data to match PatchTableRequest format
      const patchData = {
        table_name: data.table_name,
        description: data.description,
        ui: data.ui,
        // For now, we'll treat all fields as updates since we're managing the full schema
        fields_to_update: data.fields,
      };
      
      updateTableMutation.mutate(
        { data: patchData },
        {
          onSuccess: () => {
            toast.success('Table schema updated successfully');
            setActiveTab('data');
          },
          onError: (error: any) => {
            toast.error(`Failed to update table: ${error.message || 'Unknown error'}`);
          }
        }
      );
    } else {
      createTableMutation.mutate(data, {
        onSuccess: (response) => {
          toast.success('Table created successfully');
          navigate(`/data/tables/edit/${response.table_id}`);
          setActiveTab('data');
        },
        onError: (error: any) => {
          toast.error(`Failed to create table: ${error.message || 'Unknown error'}`);
        }
      });
    }
  };

  // Helper function to generate unique field names
  const generateFieldName = React.useCallback((fieldType: string, baseName?: string) => {
    if (baseName) return baseName;
    
    const fields = currentSchema?.fields || {};
    const existingFields = Object.keys(fields);
    const typeCount = existingFields.filter(field => 
      (fields[field] as any)?.type === fieldType
    ).length + 1;
    
    return `${fieldType}_${typeCount}`;
  }, [currentSchema?.properties]);

  // Memoize the onAddProperty callback to prevent infinite re-renders
  const handleAddProperty = React.useCallback((fieldType: string, fieldName?: string, fieldConfig?: any) => {
    const finalFieldName = fieldName || generateFieldName(fieldType);
    console.log('Add property clicked:', { fieldType, fieldName: finalFieldName, fieldConfig });
    
    if (!tableId || !currentSchema) {
      console.error('No tableId or schema available');
      return;
    }

    // Convert UI field type to API field type
    const apiFieldType = FIELD_TYPE_MAP[fieldType as keyof typeof FIELD_TYPE_MAP] || fieldType;
    
    // Create field configuration based on type (matching backend format)
    const fieldConfigPayload: any = {
      type: apiFieldType,
      required: fieldConfig?.required || false,
      display_name: fieldConfig?.display_name || finalFieldName,
      max_length: null,
      min_value: null,
      max_value: null,
      indexed: false,
      validation_rules: null
    };

    // Add validation rules based on API field type
    if (apiFieldType === 'string' || apiFieldType === 'email' || apiFieldType === 'url') {
      if (fieldConfig?.max_length) {
        fieldConfigPayload.max_length = fieldConfig.max_length;
        fieldConfigPayload.validation_rules = {
          max_length: { value: fieldConfig.max_length }
        };
      }
    } else if (apiFieldType === 'number') {
      if (fieldConfig?.min_value !== undefined) {
        fieldConfigPayload.min_value = fieldConfig.min_value;
      }
      if (fieldConfig?.max_value !== undefined) {
        fieldConfigPayload.max_value = fieldConfig.max_value;
      }
      if (fieldConfig?.min_value !== undefined || fieldConfig?.max_value !== undefined) {
        fieldConfigPayload.validation_rules = {
          ...(fieldConfig.min_value !== undefined && { min_value: { value: fieldConfig.min_value } }),
          ...(fieldConfig.max_value !== undefined && { max_value: { value: fieldConfig.max_value } })
        };
      }
    }

    // Optimistic update: immediately update local schema
    const fields = currentSchema.properties || {};
    const optimisticSchema = {
      ...currentSchema,
      fields: {
        ...fields,
        [finalFieldName]: fieldConfigPayload
      },
      ui: {
        ...currentSchema.ui,
        display_order: [...(currentSchema.ui.display_order || []), finalFieldName]
      },
      version: currentSchema.version + 1
    };
    
    console.log('Optimistic update: Field added to local schema');

    // Update schema with new field using PATCH endpoint
    updateTableMutation.mutate(
      { 
        data: {
          fields_to_add: {
            [finalFieldName]: fieldConfigPayload
          },
          ui: {
            display_order: [...(currentSchema.ui.display_order || []), finalFieldName]
          }
        } as any
      },
      {
        onSuccess: (serverResponse) => {
          console.log('Field added successfully');
          toast.success('Field added successfully');
        },
        onError: (error) => {
          console.error('Failed to add field:', error);
          toast.error(`Failed to add field: ${error.message || 'Unknown error'}`);
        }
      }
    );
  }, [tableId, currentSchema, updateTableMutation, generateFieldName]);

  // Function to update existing field
  const handleUpdateField = React.useCallback((fieldName: string, fieldConfig: any) => {
    console.log('Update field clicked:', { fieldName, fieldConfig });
    
    if (!tableId || !currentSchema) {
      console.error('No tableId or schema available');
      return;
    }

    // Optimistic update: immediately update local schema
    const fields = currentSchema.properties || {};
    const optimisticSchema = {
      ...currentSchema,
      fields: {
        ...fields,
        [fieldName]: {
          ...fields[fieldName],
          ...fieldConfig
        }
      },
      version: currentSchema.version + 1
    };
    
    console.log('Optimistic update: Field updated in local schema');

    // Update schema with modified field using PATCH endpoint
    updateTableMutation.mutate(
      { 
        data: {
          fields_to_update: {
            [fieldName]: fieldConfig
          }
        } as any
      },
      {
        onSuccess: (serverResponse) => {
          console.log('Field updated successfully');
          toast.success('Field updated successfully');
        },
        onError: (error) => {
          console.error('Failed to update field:', error);
          toast.error(`Failed to update field: ${error.message || 'Unknown error'}`);
        }
      }
    );
  }, [tableId, currentSchema, updateTableMutation]);

  // Helper function to get default value for field type
  const getDefaultValue = React.useCallback((fieldType: string) => {
    switch (fieldType) {
      case 'boolean':
        return false;
      case 'number':
        return 0;
      case 'date':
        return new Date().toISOString().split('T')[0];
      case 'select':
        return '';
      default:
        return '';
    }
  }, []);

  // Handle table name updates
  const handleTableNameSave = React.useCallback((newName: string) => {
    if (!tableId || !currentSchema || !newName.trim()) {
      return;
    }

    const trimmedName = newName.trim();
    if (trimmedName === currentSchema.table_name) {
      return;
    }

    console.log('Saving table name:', { tableId, currentName: currentSchema.table_name, newName: trimmedName });

    // The usePatchTableSchema hook already handles optimistic updates
    updateTableMutation.mutate(
      { 
        data: {
          table_name: trimmedName
        } as any
      },
      {
        onSuccess: (data) => {
          console.log('Table name update success:', data);
          toast.success('Table name updated successfully');
        },
        onError: (error) => {
          console.error('Failed to update table name:', error);
          toast.error(`Failed to update table name: ${error.message || 'Unknown error'}`);
        }
      }
    );
  }, [tableId, currentSchema, updateTableMutation]);

  // Handle table description updates
  const handleDescriptionSave = React.useCallback((newDescription: string) => {
    if (!tableId || !currentSchema) {
      return;
    }

    if (newDescription === currentSchema.description) {
      return;
    }

    console.log('Saving table description:', { tableId, currentDescription: currentSchema.description, newDescription });

    // The usePatchTableSchema hook already handles optimistic updates
    updateTableMutation.mutate(
      { 
        data: {
          description: newDescription
        } as any
      },
      {
        onSuccess: (data) => {
          console.log('Table description update success:', data);
          toast.success('Table description updated successfully');
        },
        onError: (error) => {
          console.error('Failed to update table description:', error);
          toast.error(`Failed to update table description: ${error.message || 'Unknown error'}`);
        }
      }
    );
  }, [tableId, currentSchema, updateTableMutation]);


  // Error handling is now done by clientLoader throwing Response objects
  // React Router will automatically handle 404 and 500 errors

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          {isEditing && currentSchema ? (
            <div className="space-y-2">
              <InlineEditTitle
                value={currentSchema.table_name}
                onSave={handleTableNameSave}
                placeholder="Untitled Table"
                validate={(value) => {
                  if (!value.trim()) return "Table name is required";
                  if (value.length > 100) return "Table name must be less than 100 characters";
                  return null;
                }}
              />
              <InlineEditDescription
                value={currentSchema.description || ''}
                onSave={handleDescriptionSave}
                placeholder="Click to add a description"
              />
            </div>
          ) : (
            <div>
              <h1 className="text-3xl font-bold tracking-tight">
                Create New Table
              </h1>
              <p className="text-muted-foreground">
                Design and create a new data table
              </p>
            </div>
          )}
        </div>
        {!isEditing && (
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowImportToCreateWizard(true)}
              title="Import data to create a new table"
            >
              <Upload className="h-4 w-4 mr-2" />
              Import Data
            </Button>
          </div>
        )}
      </div>

      {/* Tabs */}
      {isEditing && (
        <div className="flex space-x-1 rounded-lg bg-muted p-1">
          <Button
            variant={activeTab === 'data' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('data')}
            className="flex items-center space-x-2"
          >
            <Eye className="h-4 w-4" />
            <span>Data</span>
          </Button>
          <Button
            variant={activeTab === 'schema' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('schema')}
            className="flex items-center space-x-2"
          >
            <Settings className="h-4 w-4" />
            <span>Schema</span>
          </Button>
          <Button
            variant={activeTab === 'query' ? 'default' : 'ghost'}
            size="sm"
            onClick={() => setActiveTab('query')}
            className="flex items-center space-x-2"
          >
            <Bot className="h-4 w-4" />
            <span className="flex items-center gap-1">
              Query Tool
              <Badge variant="secondary" className="text-xs bg-blue-100 text-blue-800">
                Agent
              </Badge>
            </span>
          </Button>
        </div>
      )}

      {/* Content */}
      {activeTab === 'schema' ? (
        <TableSchemaManager
          tableId={tableId}
          initialSchema={currentSchema ? {
            table_name: currentSchema.table_name,
            description: currentSchema.description,
            fields: currentSchema.properties || {},
            ui: currentSchema.ui,
          } : undefined}
          onSubmit={handleSchemaSubmit}
          isLoading={isLoading}
        />
      ) : activeTab === 'query' ? (
        currentSchema && (
          <QueryAgentTools
            tableId={tableId!}
            schema={currentSchema}
          />
        )
      ) : (
        currentSchema && (
          <AdvancedDataTable
            tableId={tableId!}
            schema={currentSchema}
            onAddProperty={handleAddProperty}
          />
        )
      )}

      {/* Error Handling */}
      {(createTableMutation.error || updateTableMutation.error) && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader>
            <CardTitle className="text-red-800">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-700">
              {createTableMutation.error?.message || updateTableMutation.error?.message}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Import for creating a new table only */}

      {/* Import to Create Table Wizard */}
      <ImportToCreateTableWizard
        open={showImportToCreateWizard}
        onOpenChange={setShowImportToCreateWizard}
        onTableCreated={(newTableId, importedData) => {
          // Navigate to the newly created table
          navigate(`/data/tables/edit/${newTableId}`);
        }}
      />
    </div>
  );
}
