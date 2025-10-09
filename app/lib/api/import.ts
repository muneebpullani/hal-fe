import { apiClient } from './client';
import { IMPORT_ENDPOINTS } from './endpoints/import';

// Types based on the backend API documentation
export type ImportFormat = 'csv' | 'tsv' | 'json' | 'docx';

export interface DetectedFieldType {
  field_name: string;
  detected_type: string;
  confidence: number;
  sample_values: string[];
  validation_errors: string[];
}

export interface FileInfo {
  file_name: string;
  size_bytes: number;
  encoding?: string;
  delimiter?: string;
}

export interface ValidationSummary {
  valid_rows: number;
  invalid_rows: number;
}

export interface ImportPreviewRequest {
  file_content: string;           // Base64 encoded file content
  file_name: string;             // Original filename
  format: ImportFormat;          // "csv" | "tsv" | "json" | "docx"
  delimiter?: string;            // For CSV/TSV files (optional)
  has_header: boolean;          // Whether first row contains headers
  encoding: string;              // File encoding (default: "utf-8")
  max_preview_rows: number;     // Max rows to preview (1-1000, default: 100)
}

export interface ImportPreviewResponse {
  preview_rows: Array<Record<string, any>>;     // Sample data rows
  detected_fields: DetectedFieldType[];         // Field type detection results
  total_rows_estimated: number;                 // Total rows in file
  file_info: FileInfo;                          // File metadata
  validation_summary: ValidationSummary;        // Validation results
  suggested_mapping: Record<string, string>;    // Suggested field mapping
}

export interface ImportExecuteRequest {
  file_content: string;                    // Base64 encoded file content
  file_name: string;                      // Original filename
  format: ImportFormat;                   // "csv" | "tsv" | "json" | "docx"
  field_mapping: Record<string, string>; // {"csv_field": "table_field"}
  delimiter?: string;                     // For CSV/TSV files (optional)
  has_header: boolean;                   // Whether first row contains headers
  encoding: string;                       // File encoding (default: "utf-8")
  skip_invalid_rows: boolean;            // Skip rows with validation errors
  batch_size: number;                    // Rows per batch (1-1000, default: 100)
  idempotency_key?: string;              // Optional idempotency key
}

export interface ImportExecuteResponse {
  import_job_id: string;        // Unique job identifier
  status: ImportStatus;         // "pending" | "processing" | "completed" | "failed" | "cancelled"
  estimated_rows: number;      // Estimated number of rows to process
  created_at: string;          // ISO 8601 timestamp
  idempotency_key?: string;    // Idempotency key if provided
}

export type ImportStatus = 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';

export interface ImportError {
  row_index: number;                        // Row number in original file
  error_code: string;                       // Error code
  error_message: string;                   // Human-readable error message
  field_errors?: Record<string, string>;   // Field-specific errors
  data?: Record<string, any>;              // Original row data
}

export interface ImportStatusResponse {
  import_job_id: string;                    // Job identifier
  status: ImportStatus;                     // Current status
  progress_percentage: number;              // Progress (0.0-100.0)
  rows_processed: number;                   // Rows processed so far
  rows_successful: number;                  // Successfully imported rows
  rows_failed: number;                      // Failed rows
  errors: ImportError[];                    // Detailed error information
  started_at?: string;                      // ISO 8601 timestamp
  completed_at?: string;                    // ISO 8601 timestamp
  estimated_completion?: string;           // Estimated completion time
  errors_csv_url?: string;                 // URL to download error details
}

// API functions
export const ImportAPI = {
  // Preview import
  previewImport: async (_tableId: string | null, request: ImportPreviewRequest): Promise<ImportPreviewResponse> => {
    const raw = await apiClient.post<any>(
      IMPORT_ENDPOINTS.PREVIEW(),
      request
    );
    // Normalize backend response: detected_properties -> detected_fields
    if (!raw.detected_fields && Array.isArray(raw.detected_properties)) {
      raw.detected_fields = raw.detected_properties.map((p: any) => ({
        field_name: p.property_name,
        detected_type: p.detected_type,
        confidence: p.confidence,
        sample_values: p.sample_values || [],
        validation_errors: p.validation_errors || [],
        statistics: p.statistics || {},
        suggested_options: p.suggested_options,
        transformation_suggestions: p.transformation_suggestions,
        data_quality_issues: p.data_quality_issues,
      }));
    }
    return raw as ImportPreviewResponse;
  },

  // Execute import
  executeImport: async (tableId: string, request: ImportExecuteRequest): Promise<ImportExecuteResponse> => {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (request.idempotency_key) {
      headers['Idempotency-Key'] = request.idempotency_key;
    }

    return await apiClient.post<ImportExecuteResponse>(
      IMPORT_ENDPOINTS.EXECUTE(tableId),
      request,
      { headers }
    );
  },

  // Get import status
  getImportStatus: async (importJobId: string): Promise<ImportStatusResponse> => {
    return await apiClient.get<ImportStatusResponse>(
      IMPORT_ENDPOINTS.STATUS(importJobId)
    );
  },
};

// Utility functions
export const ImportUtils = {
  // Convert file to base64
  fileToBase64: (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64 = reader.result as string;
        // Remove data URL prefix (e.g., "data:application/csv;base64,")
        const base64Content = base64.split(',')[1];
        resolve(base64Content);
      };
      reader.onerror = error => reject(error);
    });
  },

  // Get file format from filename
  getFileFormat: (fileName: string): ImportFormat => {
    const extension = fileName.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'csv': return 'csv';
      case 'tsv': return 'tsv';
      case 'json': return 'json';
      case 'docx': return 'docx';
      default: throw new Error('Unsupported file format');
    }
  },

  // Generate unique idempotency key
  generateIdempotencyKey: (): string => {
    return `import_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  },

  // Validate file before upload
  validateFile: (file: File): { isValid: boolean; error?: string } => {
    const maxSize = 50 * 1024 * 1024; // 50MB
    const supportedFormats = ['csv', 'tsv', 'json', 'docx'];

    if (file.size > maxSize) {
      return { isValid: false, error: `File size exceeds maximum limit of ${maxSize / 1024 / 1024}MB` };
    }

    const extension = file.name.split('.').pop()?.toLowerCase();
    if (!extension || !supportedFormats.includes(extension)) {
      return { isValid: false, error: 'Unsupported file format. Supported formats: CSV, TSV, JSON, DOCX' };
    }

    return { isValid: true };
  },
};







