import React, { useState, useCallback } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '../ui/dialog'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Progress } from '../ui/progress'
import { Separator } from '../ui/separator'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Alert, AlertDescription } from '../ui/alert'
import { 
  Upload, 
  FileText, 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  X, 
  ArrowLeft, 
  ArrowRight,
  Settings,
  BarChart3,
  Database,
  Zap,
  Download
} from 'lucide-react'
import { useServerDrivenImportWorkflow } from '../../hooks/api/useServerDrivenImportWorkflow'
import { FileUploadStep } from './FileUploadStep'
import { PreviewStep } from './PreviewStep'
import { MappingStep } from './MappingStep'
import { ImportOptionsStep } from './ImportOptionsStep'
import { ImportProgressStep } from './ImportProgressStep'
import { ImportCompleteStep } from './ImportCompleteStep'
import type { ImportStep } from '../../hooks/api/useServerDrivenImportWorkflow'

interface ServerDrivenImportDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  tableId: string
  existingFields: Array<{
    id: string
    name: string
    type: string
    label: string
    options?: Array<{ value: string; label: string }>
  }>
  onImportComplete?: (result: any) => void
}

export function ServerDrivenImportDialog({
  open,
  onOpenChange,
  tableId,
  existingFields,
  onImportComplete
}: ServerDrivenImportDialogProps) {
  const {
    state,
    handleFileUpload,
    moveToMapping,
    moveToOptions,
    updateMapping,
    updateOptions,
    executeImport,
    cancelImport,
    resetWorkflow,
    isPreviewLoading,
    isExecuting,
    isPolling
  } = useServerDrivenImportWorkflow(tableId)
  
  const [showAdvancedOptions, setShowAdvancedOptions] = useState(false)
  
  // Step navigation
  const canGoToNextStep = useCallback(() => {
    switch (state.step) {
      case 'upload':
        return !!state.file
      case 'preview':
        return !!state.previewData
      case 'mapping':
        return state.mapping.some(m => m.targetField || m.createNewField)
      case 'options':
        return true
      case 'importing':
        return false
      case 'complete':
        return false
      case 'error':
        return false
      default:
        return false
    }
  }, [state])
  
  const canGoToPreviousStep = useCallback(() => {
    return ['preview', 'mapping', 'options'].includes(state.step)
  }, [state.step])
  
  const goToNextStep = useCallback(() => {
    switch (state.step) {
      case 'upload':
        if (state.file) {
          handleFileUpload(state.file)
        }
        break
      case 'preview':
        moveToMapping()
        break
      case 'mapping':
        moveToOptions()
        break
      case 'options':
        executeImport()
        break
    }
  }, [state.step, state.file, handleFileUpload, moveToMapping, moveToOptions, executeImport])
  
  const goToPreviousStep = useCallback(() => {
    switch (state.step) {
      case 'preview':
        resetWorkflow()
        break
      case 'mapping':
        // Go back to preview
        break
      case 'options':
        moveToMapping()
        break
    }
  }, [state.step, resetWorkflow, moveToMapping])
  
  const handleClose = useCallback(() => {
    if (state.step === 'importing') {
      // Don't allow closing during import
      return
    }
    
    resetWorkflow()
    onOpenChange(false)
  }, [state.step, resetWorkflow, onOpenChange])
  
  const handleImportComplete = useCallback((result: any) => {
    onImportComplete?.(result)
    onOpenChange(false)
  }, [onImportComplete, onOpenChange])
  
  // Step titles and descriptions
  const getStepInfo = (step: ImportStep) => {
    switch (step) {
      case 'upload':
        return {
          title: 'Upload File',
          description: 'Select a file to import data from',
          icon: Upload
        }
      case 'preview':
        return {
          title: 'Preview Data',
          description: 'Review the detected data structure',
          icon: FileText
        }
      case 'mapping':
        return {
          title: 'Map Fields',
          description: 'Match import columns to table fields',
          icon: Database
        }
      case 'options':
        return {
          title: 'Import Options',
          description: 'Configure import settings',
          icon: Settings
        }
      case 'importing':
        return {
          title: 'Importing Data',
          description: 'Processing your data...',
          icon: Zap
        }
      case 'complete':
        return {
          title: 'Import Complete',
          description: 'Your data has been imported successfully',
          icon: CheckCircle
        }
      case 'error':
        return {
          title: 'Import Error',
          description: 'Something went wrong during the import',
          icon: AlertCircle
        }
    }
  }
  
  const stepInfo = getStepInfo(state.step)
  const StepIcon = stepInfo.icon
  
  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/10">
              <StepIcon className="w-5 h-5 text-primary" />
            </div>
            <div>
              <DialogTitle>{stepInfo.title}</DialogTitle>
              <DialogDescription>{stepInfo.description}</DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        {/* Progress Indicator */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span>Import Progress</span>
            <span>{getStepProgress(state.step)}%</span>
          </div>
          <Progress value={getStepProgress(state.step)} className="h-2" />
          
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            {['upload', 'preview', 'mapping', 'options', 'importing', 'complete'].map((step, index) => (
              <div key={step} className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${
                  getStepIndex(state.step) >= index ? 'bg-primary' : 'bg-muted'
                }`} />
                <span className="capitalize">{step}</span>
              </div>
            ))}
          </div>
        </div>
        
        <Separator />
        
        {/* Step Content */}
        <div className="flex-1 overflow-y-auto">
          {state.step === 'upload' && (
            <FileUploadStep
              onFileSelect={handleFileUpload}
              isLoading={isPreviewLoading}
              acceptedFormats={['csv', 'tsv', 'json', 'xlsx', 'docx']}
            />
          )}
          
          {state.step === 'preview' && state.previewData && (
            <PreviewStep
              previewData={state.previewData}
              onNext={moveToMapping}
              onBack={resetWorkflow}
            />
          )}
          
          {state.step === 'mapping' && state.previewData && (
            <MappingStep
              previewData={state.previewData}
              existingFields={existingFields}
              mapping={state.mapping}
              onMappingChange={updateMapping}
              onNext={moveToOptions}
              onBack={() => {/* Go back to preview */}}
            />
          )}
          
          {state.step === 'options' && (
            <ImportOptionsStep
              options={state.options}
              onOptionsChange={updateOptions}
              showAdvanced={showAdvancedOptions}
              onToggleAdvanced={() => setShowAdvancedOptions(!showAdvancedOptions)}
              onNext={executeImport}
              onBack={moveToMapping}
            />
          )}
          
          {state.step === 'importing' && state.importStatus && (
            <ImportProgressStep
              importStatus={state.importStatus}
              onCancel={cancelImport}
              isPolling={isPolling}
            />
          )}
          
          {state.step === 'complete' && state.importStatus && (
            <ImportCompleteStep
              importStatus={state.importStatus}
              onClose={handleClose}
              onImportComplete={handleImportComplete}
            />
          )}
          
          {state.step === 'error' && (
            <div className="space-y-4">
              <Alert variant="destructive">
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  {state.error || 'An unexpected error occurred during the import process.'}
                </AlertDescription>
              </Alert>
              
              <div className="flex justify-end gap-2">
                <Button variant="outline" onClick={resetWorkflow}>
                  Start Over
                </Button>
                <Button onClick={handleClose}>
                  Close
                </Button>
              </div>
            </div>
          )}
        </div>
        
        {/* Navigation Footer */}
        {!['importing', 'complete', 'error'].includes(state.step) && (
          <>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {canGoToPreviousStep() && (
                  <Button variant="outline" onClick={goToPreviousStep}>
                    <ArrowLeft className="w-4 h-4 mr-2" />
                    Back
                  </Button>
                )}
              </div>
              
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={handleClose}>
                  Cancel
                </Button>
                
                {canGoToNextStep() && (
                  <Button onClick={goToNextStep} disabled={isPreviewLoading || isExecuting}>
                    {state.step === 'options' ? 'Start Import' : 'Next'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                )}
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  )
}

// Helper functions
function getStepIndex(step: ImportStep): number {
  const steps = ['upload', 'preview', 'mapping', 'options', 'importing', 'complete']
  return steps.indexOf(step)
}

function getStepProgress(step: ImportStep): number {
  const stepIndex = getStepIndex(step)
  return Math.round((stepIndex / 5) * 100)
}

export default ServerDrivenImportDialog
