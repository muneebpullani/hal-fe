import { useState, useCallback, useEffect, useRef } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { TablesAPI, type ImportPreviewRequest, type ImportPreviewResponse, type ImportExecuteRequest, type ImportExecuteResponse, type ImportStatusResponse } from '../../lib/api/tables'
import { queryKeys } from '../../lib/api/query-config'
import { generateIdempotencyKey } from '../../lib/api/tables'
import { showErrorToast } from '../../lib/api/error-handling'
import { toast } from 'sonner'

// Import workflow steps
export type ImportStep = 'upload' | 'preview' | 'mapping' | 'options' | 'importing' | 'complete' | 'error'

// Import workflow state
export interface ImportWorkflowState {
  step: ImportStep
  file: File | null
  fileContent: string | null
  previewData: ImportPreviewResponse | null
  mapping: Array<{
    importColumn: string
    targetField?: string
    createNewField?: boolean
    newFieldType?: string
    newFieldLabel?: string
    newFieldOptions?: Array<{ value: string; label: string }>
    transformation?: {
      type: 'trim' | 'lowercase' | 'uppercase' | 'regex_replace' | 'date_parse' | 'number_parse'
      params?: Record<string, any>
    }
    validationRules?: {
      required?: boolean
      minLength?: number
      maxLength?: number
      pattern?: string
    }
  }>
  options: {
    createMissingFields: boolean
    updateExistingFields: boolean
    skipInvalidRows: boolean
    validateDataTypes: boolean
    autoTrimWhitespace: boolean
    handleDuplicates: 'skip' | 'update' | 'error'
    preserveOriginalFormatting: boolean
    autoDetectTypes: boolean
  }
  importJobId: string | null
  importStatus: ImportStatusResponse | null
  error: string | null
}

// Enhanced import workflow hook
export function useServerDrivenImportWorkflow(tableId: string) {
  const queryClient = useQueryClient()
  const [state, setState] = useState<ImportWorkflowState>({
    step: 'upload',
    file: null,
    fileContent: null,
    previewData: null,
    mapping: [],
    options: {
      createMissingFields: true,
      updateExistingFields: false,
      skipInvalidRows: true,
      validateDataTypes: true,
      autoTrimWhitespace: true,
      handleDuplicates: 'skip',
      preserveOriginalFormatting: false,
      autoDetectTypes: true
    },
    importJobId: null,
    importStatus: null,
    error: null
  })
  
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const idempotencyKeyRef = useRef<string | null>(null)
  
  // File upload and preview
  const previewMutation = useMutation({
    mutationFn: (request: ImportPreviewRequest) => TablesAPI.importPreview(tableId, request),
    onSuccess: (data) => {
      setState(prev => ({
        ...prev,
        previewData: data,
        step: 'preview',
        error: null
      }))
      
      // Auto-generate initial mapping
      const initialMapping = data.detected_fields.map(field => ({
        importColumn: field.field_name,
        targetField: data.suggested_mapping[field.field_name] || undefined,
        createNewField: !data.suggested_mapping[field.field_name],
        newFieldType: field.detected_type,
        newFieldLabel: field.field_name,
        newFieldOptions: field.suggested_options,
        transformation: field.transformation_suggestions?.[0] ? {
          type: field.transformation_suggestions[0].type,
          params: {}
        } : undefined,
        validationRules: {
          required: field.data_quality_issues?.some(issue => issue.type === 'missing_values') || false,
          minLength: field.statistics.min_length,
          maxLength: field.statistics.max_length
        }
      }))
      
      setState(prev => ({
        ...prev,
        mapping: initialMapping
      }))
      
      toast.success('File preview generated successfully')
    },
    onError: (error) => {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to generate preview',
        step: 'error'
      }))
      showErrorToast(error, 'Preview failed')
    }
  })
  
  // Import execution
  const executeMutation = useMutation({
    mutationFn: (request: ImportExecuteRequest) => TablesAPI.importExecute(tableId, request),
    onSuccess: (data) => {
      setState(prev => ({
        ...prev,
        importJobId: data.import_job_id,
        step: 'importing',
        error: null
      }))
      
      // Start polling for status
      startStatusPolling(data.import_job_id)
      
      toast.success('Import job started successfully')
    },
    onError: (error) => {
      setState(prev => ({
        ...prev,
        error: error.message || 'Failed to start import',
        step: 'error'
      }))
      showErrorToast(error, 'Import failed')
    }
  })
  
  // Status polling
  const statusQuery = useQuery({
    queryKey: queryKeys.imports.status(state.importJobId || ''),
    queryFn: () => TablesAPI.importStatus(tableId, state.importJobId!),
    enabled: !!state.importJobId && state.step === 'importing',
    refetchInterval: 2000, // Poll every 2 seconds
    onSuccess: (data) => {
      setState(prev => ({
        ...prev,
        importStatus: data
      }))
      
      // Check if import is complete
      if (data.status === 'completed' || data.status === 'failed' || data.status === 'cancelled') {
        stopStatusPolling()
        
        if (data.status === 'completed') {
          setState(prev => ({
            ...prev,
            step: 'complete'
          }))
          
          // Invalidate table data to refresh
          queryClient.invalidateQueries({ queryKey: queryKeys.tableData.all(tableId) })
          queryClient.invalidateQueries({ queryKey: queryKeys.tables.schemas.detail(tableId) })
          
          toast.success(`Import completed successfully! ${data.result?.successful_rows || 0} rows imported`)
        } else {
          setState(prev => ({
            ...prev,
            step: 'error',
            error: data.error?.message || 'Import failed'
          }))
          
          toast.error(`Import failed: ${data.error?.message || 'Unknown error'}`)
        }
      }
    },
    onError: (error) => {
      console.error('Status polling error:', error)
    }
  })
  
  // Start status polling
  const startStatusPolling = useCallback((jobId: string) => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
    }
    
    pollingIntervalRef.current = setInterval(() => {
      queryClient.invalidateQueries({ queryKey: queryKeys.imports.status(jobId) })
    }, 2000)
  }, [queryClient])
  
  // Stop status polling
  const stopStatusPolling = useCallback(() => {
    if (pollingIntervalRef.current) {
      clearInterval(pollingIntervalRef.current)
      pollingIntervalRef.current = null
    }
  }, [])
  
  // File upload handler
  const handleFileUpload = useCallback(async (file: File) => {
    try {
      const fileContent = await fileToBase64(file)
      const idempotencyKey = generateIdempotencyKey('import_preview', tableId)
      idempotencyKeyRef.current = idempotencyKey
      
      setState(prev => ({
        ...prev,
        file,
        fileContent,
        step: 'preview',
        error: null
      }))
      
      // Determine file format
      const format = getFileFormat(file.name)
      
      const request: ImportPreviewRequest = {
        file_content: fileContent,
        file_name: file.name,
        format,
        auto_detect_types: true,
        max_preview_rows: 100
      }
      
      await previewMutation.mutateAsync(request)
    } catch (error) {
      setState(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Failed to upload file',
        step: 'error'
      }))
    }
  }, [tableId, previewMutation])
  
  // Move to mapping step
  const moveToMapping = useCallback(() => {
    setState(prev => ({
      ...prev,
      step: 'mapping'
    }))
  }, [])
  
  // Move to options step
  const moveToOptions = useCallback(() => {
    setState(prev => ({
      ...prev,
      step: 'options'
    }))
  }, [])
  
  // Update mapping
  const updateMapping = useCallback((mapping: ImportWorkflowState['mapping']) => {
    setState(prev => ({
      ...prev,
      mapping
    }))
  }, [])
  
  // Update options
  const updateOptions = useCallback((options: Partial<ImportWorkflowState['options']>) => {
    setState(prev => ({
      ...prev,
      options: { ...prev.options, ...options }
    }))
  }, [])
  
  // Execute import
  const executeImport = useCallback(async () => {
    if (!state.file || !state.fileContent || !state.previewData) {
      throw new Error('Missing required data for import')
    }
    
    const format = getFileFormat(state.file.name)
    const idempotencyKey = generateIdempotencyKey('import_execute', tableId)
    
    const request: ImportExecuteRequest = {
      file_content: state.fileContent,
      file_name: state.file.name,
      format,
      field_mapping: state.mapping.map(m => ({
        import_column: m.importColumn,
        target_field: m.targetField,
        create_new_field: m.createNewField,
        new_field_type: m.newFieldType,
        new_field_label: m.newFieldLabel,
        new_field_options: m.newFieldOptions,
        transformation: m.transformation,
        validation_rules: m.validationRules
      })),
      options: state.options
    }
    
    await executeMutation.mutateAsync(request)
  }, [state, tableId, executeMutation])
  
  // Cancel import
  const cancelImport = useCallback(async () => {
    if (state.importJobId) {
      try {
        await TablesAPI.cancelImport(tableId, state.importJobId)
        stopStatusPolling()
        setState(prev => ({
          ...prev,
          step: 'error',
          error: 'Import cancelled by user'
        }))
        toast.info('Import cancelled')
      } catch (error) {
        console.error('Failed to cancel import:', error)
      }
    }
  }, [state.importJobId, tableId, stopStatusPolling])
  
  // Reset workflow
  const resetWorkflow = useCallback(() => {
    stopStatusPolling()
    setState({
      step: 'upload',
      file: null,
      fileContent: null,
      previewData: null,
      mapping: [],
      options: {
        createMissingFields: true,
        updateExistingFields: false,
        skipInvalidRows: true,
        validateDataTypes: true,
        autoTrimWhitespace: true,
        handleDuplicates: 'skip',
        preserveOriginalFormatting: false,
        autoDetectTypes: true
      },
      importJobId: null,
      importStatus: null,
      error: null
    })
  }, [stopStatusPolling])
  
  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopStatusPolling()
    }
  }, [stopStatusPolling])
  
  return {
    // State
    state,
    
    // Actions
    handleFileUpload,
    moveToMapping,
    moveToOptions,
    updateMapping,
    updateOptions,
    executeImport,
    cancelImport,
    resetWorkflow,
    
    // Loading states
    isPreviewLoading: previewMutation.isPending,
    isExecuting: executeMutation.isPending,
    isPolling: statusQuery.isFetching,
    
    // Error states
    previewError: previewMutation.error,
    executeError: executeMutation.error,
    statusError: statusQuery.error
  }
}

// Utility functions
function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const result = reader.result as string
      // Remove data URL prefix
      const base64 = result.split(',')[1]
      resolve(base64)
    }
    reader.onerror = reject
    reader.readAsDataURL(file)
  })
}

function getFileFormat(fileName: string): 'csv' | 'tsv' | 'json' | 'xlsx' | 'docx' {
  const extension = fileName.split('.').pop()?.toLowerCase()
  
  switch (extension) {
    case 'csv':
      return 'csv'
    case 'tsv':
      return 'tsv'
    case 'json':
      return 'json'
    case 'xlsx':
    case 'xls':
      return 'xlsx'
    case 'docx':
    case 'doc':
      return 'docx'
    default:
      return 'csv' // Default fallback
  }
}

// Export the hook
export default useServerDrivenImportWorkflow
