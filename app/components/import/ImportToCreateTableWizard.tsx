import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { FileUploadStep } from './FileUploadStep';
import { ImportPreviewStep } from './ImportPreviewStep';
import { ImportFieldMappingStep } from './ImportFieldMappingStep';
import { ImportProgressStep } from './ImportProgressStep';
import { ImportAPI, ImportUtils } from '../../lib/api/import';
import { toast } from 'sonner';

type ImportStep = 'upload' | 'preview' | 'mapping' | 'importing' | 'complete';

interface ImportToCreateTableWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTableCreated: (tableId: string, importedData: any[]) => void;
}

export function ImportToCreateTableWizard({
  open,
  onOpenChange,
  onTableCreated,
}: ImportToCreateTableWizardProps) {
  const [step, setStep] = useState<ImportStep>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<any>(null);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [tableName, setTableName] = useState<string>('');
  const [tableDescription, setTableDescription] = useState<string>('');

  const handleClose = () => {
    // Reset state
    setStep('upload');
    setFile(null);
    setPreviewData(null);
    setFieldMapping({});
    setIsLoading(false);
    setError(undefined);
    setTableName('');
    setTableDescription('');
    onOpenChange(false);
  };

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    setStep('preview');
    setIsLoading(true);
    setError(undefined);

    try {
      // For new table creation, we'll use a temporary table ID
      // The actual table will be created after field mapping
      const base64Content = await ImportUtils.fileToBase64(selectedFile);
      const format = ImportUtils.getFileFormat(selectedFile.name);

      // Generate preview without table id (lazy creation)
      const preview = await ImportAPI.previewImport(null as any, {
        file_content: base64Content,
        file_name: selectedFile.name,
        format,
        has_header: true,
        encoding: 'utf-8',
        max_preview_rows: 100,
      });

      setPreviewData(preview);
      setFieldMapping(preview.suggested_mapping);
      
      // Set default table name from file name
      const defaultTableName = selectedFile.name.split('.')[0].replace(/[^a-zA-Z0-9_]/g, '_');
      setTableName(defaultTableName);
    } catch (error: any) {
      setError(`Preview failed: ${error.message}`);
      setStep('upload');
    } finally {
      setIsLoading(false);
    }
  };

  interface TableResponse {
    table_id: string;
    properties: Record<string, any>;
    [key: string]: any;
  }

  interface BulkInsertResponse {
    operation: string;
    success_count: number;
    error_count: number;
    errors: Array<{ error_message: string }>;
    created_ids: string[];
    idempotency_key: string;
  }

  const handleImportFromPreview = async (fieldSchemas: any[]) => {
    if (!file) return;

    setStep('importing');
    setError(undefined);

    try {
      // Step 1: Create table with schema
      setIsLoading(true); // Loading state for schema creation
      const finalTableName = tableName || `${file.name.split('.')[0]}_${Date.now()}`;
      
      // Sanitize property names function
      const sanitizePropertyName = (name: string) => {
        return name
          .replace(/\s+/g, '_')  // Replace spaces with underscores
          .replace(/[^a-zA-Z0-9_]/g, '') // Remove invalid characters
          .replace(/^[0-9]/, 'field_$&'); // Ensure it starts with letter
      };

      // Create field name mapping once to ensure consistency
      // Use clean field names without numeric suffixes
      const fieldNameMapping = Object.fromEntries(
        fieldSchemas.map(schema => [
          schema.originalName, // Original field name from CSV
          sanitizePropertyName(schema.fieldName) // Clean sanitized property name
        ])
      );

      // Transform field schemas into new API format with sanitized names
      const properties = Object.fromEntries(
        fieldSchemas.map(schema => {
          const propertyName = fieldNameMapping[schema.originalName];
          return [
            propertyName,
            {
              type: schema.type === 'number' ? 'string' : schema.type, // Store phone numbers as strings
              required: schema.originalName === 'Name' || schema.originalName === 'Phone',
              display_name: schema.fieldName, // Keep original name for display
              description: `Imported from ${file.name}`,
              indexed: ['Name', 'Phone'].includes(schema.originalName),
              query_metadata: {
                searchable: ['Name', 'Phone'].includes(schema.originalName),
                filterable: true,
                examples: schema.sampleValues?.slice(0, 3) || [],
                common_values: schema.originalName === 'Status' ? ['New', 'Pending', 'Completed'] :
                             schema.originalName === 'Lead Quality' ? ['High', 'Medium', 'Low'] :
                             schema.originalName === 'ChatStatus' ? ['Open', 'Resolved', 'Pending'] :
                             undefined
              }
            }
          ];
        })
      );

      const tablePayload = {
        table_name: finalTableName,
        properties,
        auto_generate_query_configs: false, // Disable auto-generation of query configs
        description: tableDescription || `Imported from ${file.name}`
      };

      // Create table using the API
      const { apiClient } = await import('../../lib/api/client');
      const { TABLES_ENDPOINTS } = await import('../../lib/api/endpoints/tables');
      
      // Step 1: Create table schema
      let tableId: string;
      try {
        const tableResponse = await apiClient.post<TableResponse>(TABLES_ENDPOINTS.SCHEMAS.CREATE(), tablePayload);
        console.log('Table creation response:', tableResponse);
        
        if (!tableResponse?.table_id) {
          console.error('❌ Invalid table creation response:', tableResponse);
          throw new Error('Table creation failed: Invalid response format');
        }
        
        tableId = tableResponse.table_id;
        console.log('✅ Table schema created successfully:', tableId);
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
        console.error('❌ Table schema creation failed:', { error, response: error.response?.data });
        setError(`Table schema creation failed: ${errorMessage}`);
        setStep('preview');
        throw error;
      }

      // Step 2: Bulk insert data
      try {
        setIsLoading(false); // Switch loading state to data import
        await new Promise(resolve => setTimeout(resolve, 500)); // Small delay for visual feedback

        // Transform preview rows into the correct format using the same field name mapping
        const rows = previewData.preview_rows.map((row: Record<string, any>) => {
          const transformedRow: Record<string, string> = {};
          fieldSchemas.forEach(schema => {
            // Use the same field name mapping that was used for schema creation
            const propertyName = fieldNameMapping[schema.originalName];
            transformedRow[propertyName] = row[schema.originalName] || '';
          });
          return transformedRow;
        });

        const bulkInsertPayload = {
          rows,
          batch_size: 100,
          skip_validation: false
        };

        // Generate a unique idempotency key
        const idempotencyKey = `import_${Date.now()}_${Math.random().toString(36).slice(2)}`;

        console.log('🚀 Starting bulk data insert for table:', tableId);
        const bulkInsertResponse = await apiClient.post<BulkInsertResponse>(
          TABLES_ENDPOINTS.DATA.BULK_CREATE(tableId),
          bulkInsertPayload,
          {
            headers: {
              'Content-Type': 'application/json',
              'Idempotency-Key': idempotencyKey
            }
          }
        );

        if (!bulkInsertResponse) {
          console.error('❌ Invalid bulk insert response:', bulkInsertResponse);
          throw new Error('Bulk insert failed: Invalid response format');
        }

        if (bulkInsertResponse.error_count === 0) {
          console.log('✅ Bulk data insert completed successfully');
          setStep('complete');
          const successMessage = bulkInsertResponse.error_count > 0 
            ? `Table created with ${bulkInsertResponse.success_count} rows. ${bulkInsertResponse.error_count} rows failed.`
            : `Table created with ${bulkInsertResponse.success_count} rows successfully!`;
          toast.success(successMessage);
          onTableCreated(tableId, previewData.preview_rows);
        } else {
          console.error('❌ Bulk insert failed:', bulkInsertResponse);
          throw new Error(`Import failed: ${bulkInsertResponse.errors?.[0]?.error_message || 'Unknown error'}`);
        }
      } catch (error: any) {
        const errorMessage = error.response?.data?.message || error.message || 'Unknown error';
        console.error('❌ Bulk data insert failed:', { error, response: error.response?.data });
        setError(`Bulk data insert failed: ${errorMessage}`);
        setStep('preview');
        throw error;
      }

    } catch (error: any) {
      // This catch block handles any errors that weren't caught in the inner try-catch blocks
      console.error('❌ Import process failed:', error);
      if (!error.message.includes('failed:')) {
        // Only set error if it wasn't already set in the inner catch blocks
        setError(`Import failed: ${error.message}`);
        setStep('preview');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const mapDetectedTypeToAPIType = (detectedType: string): string => {
    switch (detectedType.toLowerCase()) {
      case 'email': return 'email';
      case 'number': return 'number';
      case 'date': return 'date';
      case 'boolean': return 'boolean';
      case 'url': return 'url';
      default: return 'string';
    }
  };

  const getStepContent = () => {
    switch (step) {
      case 'upload':
        return (
          <FileUploadStep
            onFileSelect={handleFileSelect}
            error={error}
            isLoading={isLoading}
          />
        );

      case 'preview':
        if (!previewData || !file) return null;
        return (
        <ImportPreviewStep
          preview={previewData}
          fileName={file.name}
          tableName={tableName}
          tableDescription={tableDescription}
          onTableNameChange={setTableName}
          onTableDescriptionChange={setTableDescription}
          onImport={handleImportFromPreview}
          onBack={() => setStep('upload')}
        />
        );

      case 'importing':
        return (
          <div className="space-y-6 text-center py-8">
            <div className="space-y-4">
              <div className="flex flex-col items-center gap-2">
                <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
                <div className="flex items-center gap-2 text-sm font-medium">
                  <div className="flex items-center gap-1.5">
                    <div className={`h-2 w-2 rounded-full ${isLoading ? 'bg-blue-600' : 'bg-green-600'}`}></div>
                    <span className={isLoading ? 'text-blue-600' : 'text-green-600'}>Creating Table Schema</span>
                  </div>
                  <span className="text-muted-foreground">→</span>
                  <div className="flex items-center gap-1.5">
                    <div className={`h-2 w-2 rounded-full ${!isLoading ? 'bg-blue-600' : 'bg-muted'}`}></div>
                    <span className={!isLoading ? 'text-blue-600' : 'text-muted-foreground'}>Importing Data</span>
                  </div>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold">
                  {isLoading ? "Creating Table Schema" : "Importing Data"}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {isLoading 
                    ? "Setting up table structure and configuring query tools..."
                    : "Importing and validating your data rows..."}
                </p>
              </div>
            </div>
          </div>
        );

      case 'complete':
        return (
          <div className="space-y-6 text-center py-8">
            <div className="space-y-4">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-green-800">Table Created Successfully!</h3>
                <p className="text-sm text-green-700">
                  Your table has been created and data has been imported.
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 'upload':
        return 'Import Data to Create Table';
      case 'preview':
        return 'Configure Schema & Preview Data';
      case 'importing':
        return 'Creating Table';
      case 'complete':
        return 'Table Created';
      default:
        return 'Import Data';
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case 'upload':
        return 'Upload a file to create a new table with imported data';
      case 'preview':
        return 'Review and customize your table schema before importing';
      case 'importing':
        return 'Creating your table and importing data...';
      case 'complete':
        return 'Your table has been created successfully';
      default:
        return 'Import data from CSV, TSV, JSON, or DOCX files';
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[900px] max-w-[90vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{getStepTitle()}</DialogTitle>
          <DialogDescription>
            {getStepDescription()}
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {getStepContent()}
        </div>
      </DialogContent>
    </Dialog>
  );
}
