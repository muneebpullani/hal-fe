import { useMutation, useQuery } from '@tanstack/react-query';
import { ImportAPI, ImportUtils, type ImportPreviewRequest, type ImportExecuteRequest } from '../../lib/api/import';

// Preview import hook
export function useImportPreview() {
  return useMutation({
    mutationFn: ({ tableId, request }: { tableId: string; request: ImportPreviewRequest }) =>
      ImportAPI.previewImport(tableId, request),
  });
}

// Execute import hook
export function useImportExecute() {
  return useMutation({
    mutationFn: ({ tableId, request }: { tableId: string; request: ImportExecuteRequest }) =>
      ImportAPI.executeImport(tableId, request),
  });
}

// Import status hook
export function useImportStatus(importJobId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ['import-status', importJobId],
    queryFn: () => ImportAPI.getImportStatus(importJobId),
    enabled: enabled && !!importJobId,
    refetchInterval: (data) => {
      // Stop polling if import is completed or failed
      if (data?.status === 'completed' || data?.status === 'failed' || data?.status === 'cancelled') {
        return false;
      }
      return 2000; // Poll every 2 seconds
    },
  });
}

// Combined import hook for the complete flow
export function useImportFlow(tableId: string) {
  const previewMutation = useImportPreview();
  const executeMutation = useImportExecute();

  const previewImport = async (file: File) => {
    const validation = ImportUtils.validateFile(file);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    const base64Content = await ImportUtils.fileToBase64(file);
    const format = ImportUtils.getFileFormat(file.name);

    const request: ImportPreviewRequest = {
      file_content: base64Content,
      file_name: file.name,
      format,
      has_header: true,
      encoding: 'utf-8',
      max_preview_rows: 100,
    };

    return previewMutation.mutateAsync({ tableId, request });
  };

  const executeImport = async (
    file: File,
    fieldMapping: Record<string, string>,
    options: {
      skipInvalidRows?: boolean;
      batchSize?: number;
      idempotencyKey?: string;
    } = {}
  ) => {
    const validation = ImportUtils.validateFile(file);
    if (!validation.isValid) {
      throw new Error(validation.error);
    }

    const base64Content = await ImportUtils.fileToBase64(file);
    const format = ImportUtils.getFileFormat(file.name);

    const request: ImportExecuteRequest = {
      file_content: base64Content,
      file_name: file.name,
      format,
      field_mapping: fieldMapping,
      has_header: true,
      encoding: 'utf-8',
      skip_invalid_rows: options.skipInvalidRows ?? true,
      batch_size: options.batchSize ?? 100,
      idempotency_key: options.idempotencyKey ?? ImportUtils.generateIdempotencyKey(),
    };

    return executeMutation.mutateAsync({ tableId, request });
  };

  return {
    previewImport,
    executeImport,
    isPreviewing: previewMutation.isPending,
    isExecuting: executeMutation.isPending,
    previewError: previewMutation.error,
    executeError: executeMutation.error,
    previewData: previewMutation.data,
    executeData: executeMutation.data,
  };
}