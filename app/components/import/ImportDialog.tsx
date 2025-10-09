import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import { useFileImport } from '../../hooks/useFileImport';
import { FileUploadStep } from './FileUploadStep';
import { PreviewStep } from './PreviewStep';
import { MappingStep } from './MappingStep';
import { Progress } from '../ui/progress';
import { CheckCircle } from 'lucide-react';

// Import the Field interface from our table create component
interface Field {
  id: string;
  name: string;
  type: 'text' | 'email' | 'number' | 'select' | 'date' | 'boolean' | 'url';
  label: string;
  required: boolean;
  width: number;
}

interface TableRowData {
  id: string;
  [key: string]: any;
}

interface ImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  existingFields: Field[];
  onImportComplete: (importedData: TableRowData[], newFields: Field[]) => void;
  onCreateField: (originalName: string, type: Field['type']) => string; // Returns the new field ID
}

export function ImportDialog({ 
  open, 
  onOpenChange, 
  existingFields,
  onImportComplete,
  onCreateField
}: ImportDialogProps) {
  const { state, parseFile, updateColumnMapping, autoMapColumns, updatePreview, resetImport, setStep } = useFileImport();

  const handleClose = () => {
    resetImport();
    onOpenChange(false);
  };

  const handlePreviewNext = () => {
    if (state.preview) {
      // Auto-map columns when moving to mapping step
      const autoMappedColumns = autoMapColumns(state.preview.columns, existingFields);
      
      // Update the state with auto-mapped columns
      const updatedPreview = {
        ...state.preview,
        columns: autoMappedColumns,
      };
      
      // Update the preview state and move to mapping step
      updatePreview(updatedPreview);
      setStep('mapping');
    }
  };

  const handleFileSelect = (file: File) => {
    parseFile(file);
  };

  const handleCreateField = (originalName: string, type: Field['type']) => {
    // Create the field in the parent component and get the new field ID
    const newFieldId = onCreateField(originalName, type);
    
    // Auto-map this column to the new field
    updateColumnMapping(originalName, newFieldId);
  };

  const handleImport = async () => {
    if (!state.preview) return;

    setStep('importing');

    try {
      // Simulate import process
      const mappedColumns = state.preview.columns.filter(col => col.mappedFieldId);
      
      // Convert preview data to table format
      const importedData: TableRowData[] = state.preview.data.map((row, index) => {
        const newRow: TableRowData = { id: `imported_${Date.now()}_${index}` };
        
        mappedColumns.forEach(column => {
          const field = existingFields.find(f => f.id === column.mappedFieldId);
          if (field) {
            newRow[field.name] = row[column.originalName] || '';
          }
        });
        
        return newRow;
      });

      // For now, we'll just return the imported data
      // In a real implementation, this would make API calls
      setTimeout(() => {
        onImportComplete(importedData, []);
        handleClose();
      }, 2000);

    } catch (error) {
      console.error('Import failed:', error);
      // Handle error
    }
  };

  const getStepContent = () => {
    switch (state.step) {
      case 'upload':
        return (
          <FileUploadStep
            onFileSelect={handleFileSelect}
            error={state.error}
            isLoading={state.isLoading}
          />
        );

      case 'preview':
        if (!state.preview || !state.file) return null;
        return (
          <PreviewStep
            preview={state.preview}
            fileName={state.file.name}
            onNext={handlePreviewNext}
            onBack={() => setStep('upload')}
          />
        );

      case 'mapping':
        if (!state.preview) return null;
        return (
          <MappingStep
            preview={state.preview}
            existingFields={existingFields}
            onUpdateMapping={updateColumnMapping}
            onCreateField={handleCreateField}
            onNext={handleImport}
            onBack={() => setStep('preview')}
          />
        );

      case 'importing':
        return (
          <div className="space-y-6 text-center py-8">
            <div className="space-y-4">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto" />
              <div>
                <h3 className="text-lg font-semibold">Importing Data</h3>
                <p className="text-sm text-muted-foreground">
                  Please wait while we import your data...
                </p>
              </div>
              <div className="max-w-xs mx-auto">
                <Progress value={75} className="h-2" />
                <p className="text-xs text-muted-foreground mt-2">
                  Processing {state.preview?.totalRows || 0} rows...
                </p>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[900px] max-w-[90vw] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Import Data</DialogTitle>
          <DialogDescription>
            Import data from CSV or Excel files into your table
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {getStepContent()}
        </div>
      </DialogContent>
    </Dialog>
  );
}
