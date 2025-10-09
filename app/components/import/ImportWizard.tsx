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
import { useImportFlow } from '../../hooks/api/useImport';
import { toast } from 'sonner';

type ImportStep = 'upload' | 'preview' | 'mapping' | 'importing' | 'complete';

interface ImportWizardProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tableId: string;
  existingFields: Array<{ id: string; name: string; type: string; label: string }>;
  onCreateField: (originalName: string, type: string) => string;
  onImportComplete?: () => void;
}

export function ImportWizard({
  open,
  onOpenChange,
  tableId,
  existingFields,
  onCreateField,
  onImportComplete,
}: ImportWizardProps) {
  const [step, setStep] = useState<ImportStep>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [previewData, setPreviewData] = useState<any>(null);
  const [fieldMapping, setFieldMapping] = useState<Record<string, string>>({});
  const [importJobId, setImportJobId] = useState<string | null>(null);

  const {
    previewImport,
    executeImport,
    isPreviewing,
    isExecuting,
    previewError,
    executeError,
  } = useImportFlow(tableId);

  const handleClose = () => {
    // Reset state
    setStep('upload');
    setFile(null);
    setPreviewData(null);
    setFieldMapping({});
    setImportJobId(null);
    onOpenChange(false);
  };

  const handleFileSelect = async (selectedFile: File) => {
    setFile(selectedFile);
    setStep('preview');

    try {
      const preview = await previewImport(selectedFile);
      setPreviewData(preview);
      setFieldMapping(preview.suggested_mapping);
    } catch (error: any) {
      toast.error(`Preview failed: ${error.message}`);
      setStep('upload');
    }
  };

  const handlePreviewNext = () => {
    setStep('mapping');
  };

  const handleMappingNext = async (mapping: Record<string, string>) => {
    if (!file) return;

    setStep('importing');
    setFieldMapping(mapping);

    try {
      const result = await executeImport(file, mapping, {
        skipInvalidRows: true,
        batchSize: 100,
      });
      setImportJobId(result.import_job_id);
    } catch (error: any) {
      toast.error(`Import failed: ${error.message}`);
      setStep('mapping');
    }
  };

  const handleImportComplete = () => {
    setStep('complete');
    toast.success('Import completed successfully!');
    onImportComplete?.();
    
    // Auto-close after a short delay
    setTimeout(() => {
      handleClose();
    }, 2000);
  };

  const handleRetry = () => {
    setStep('upload');
    setFile(null);
    setPreviewData(null);
    setFieldMapping({});
    setImportJobId(null);
  };

  const getStepContent = () => {
    switch (step) {
      case 'upload':
        return (
          <FileUploadStep
            onFileSelect={handleFileSelect}
            error={previewError?.message}
            isLoading={isPreviewing}
          />
        );

      case 'preview':
        if (!previewData || !file) return null;
        return (
          <ImportPreviewStep
            preview={previewData}
            fileName={file.name}
            onNext={handlePreviewNext}
            onBack={() => setStep('upload')}
          />
        );

      case 'mapping':
        if (!previewData) return null;
        return (
          <ImportFieldMappingStep
            preview={previewData}
            existingFields={existingFields}
            onCreateField={onCreateField}
            onNext={handleMappingNext}
            onBack={() => setStep('preview')}
          />
        );

      case 'importing':
        if (!importJobId) return null;
        return (
          <ImportProgressStep
            importJobId={importJobId}
            onComplete={handleImportComplete}
            onRetry={handleRetry}
          />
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
                <h3 className="text-lg font-semibold text-green-800">Import Complete!</h3>
                <p className="text-sm text-green-700">
                  Your data has been successfully imported into the table.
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
        return 'Upload File';
      case 'preview':
        return 'Preview Data';
      case 'mapping':
        return 'Map Fields';
      case 'importing':
        return 'Importing Data';
      case 'complete':
        return 'Import Complete';
      default:
        return 'Import Data';
    }
  };

  const getStepDescription = () => {
    switch (step) {
      case 'upload':
        return 'Select a file to import into your table';
      case 'preview':
        return 'Review the detected fields and data preview';
      case 'mapping':
        return 'Map file fields to table fields';
      case 'importing':
        return 'Importing your data, please wait...';
      case 'complete':
        return 'Your data has been successfully imported';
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













