import { apiClient } from './client'

// Field type mapping for API compatibility
export const FIELD_TYPE_MAP = {
  'text': 'string',
  'email': 'email', 
  'number': 'number',
  'select': 'string', // Select fields are stored as strings
  'date': 'date',
  'boolean': 'boolean',
  'url': 'url'
} as const

// Reverse mapping for UI display
export const API_FIELD_TYPE_MAP = {
  'string': 'text',
  'email': 'email',
  'number': 'number', 
  'date': 'date',
  'boolean': 'boolean',
  'url': 'url',
  'array': 'text', // Map array to text for now
  'object': 'text' // Map object to text for now
} as const

// Types for API requests and responses
export interface TableSchema {
  table_id: string
  table_name: string
  description?: string
  tenant_id: string
  user_id: string
  fields: Record<string, FieldDefinition>
  ui: TableUI
  suggested_indexes?: IndexSuggestion[]
  created_at: number
  updated_at: number
  version: number
}

export interface FieldDefinition {
  type: 'string' | 'email' | 'number' | 'boolean' | 'date' | 'url' | 'array' | 'object'
  required: boolean
  display_name: string | null
  max_length: number | null
  min_value: number | null
  max_value: number | null
  indexed: boolean
  validation_rules: any | null
  added_at: string | null
  added_by: string | null
}

export interface SelectOption {
  value: string
  label: string
}

export interface FieldValidation {
  min_length?: number
  max_length?: number
  min?: number
  max?: number
  pattern?: string
}

export interface TableUI {
  display_order: string[]
  hidden_fields: string[]
  field_groups?: Record<string, string[]>
  column_widths?: Record<string, number> // New field for width persistence
}

export interface IndexSuggestion {
  field: string
  unique?: boolean
  type?: 'single' | 'compound'
}

export interface CreateTableRequest {
  table_name: string
  description?: string
  fields: Record<string, FieldDefinition>
  ui?: TableUI
  suggested_indexes?: IndexSuggestion[]
}

export interface UpdateTableRequest {
  table_name?: string
  description?: string
  fields?: Record<string, FieldDefinition>
  ui?: TableUI
}

export interface PatchTableRequest {
  table_name?: string
  description?: string
  fields_to_add?: Record<string, FieldDefinition>
  fields_to_update?: Record<string, Partial<FieldDefinition>>
  fields_to_remove?: string[]
  ui?: TableUI
  // Backend expects properties instead of fields
  properties?: Record<string, FieldDefinition>
}

// UI Field Definition (what the frontend sends)
export interface UIFieldDefinition {
  type: 'text' | 'email' | 'number' | 'boolean' | 'date' | 'select' | 'url'
  required: boolean
  label: string
  placeholder?: string
  validation?: FieldValidation
  options?: SelectOption[] // Canonical {value, label} format
}

// UI Create Table Request (what the frontend sends)
export interface UICreateTableRequest {
  table_name: string
  description?: string
  properties: Record<string, UIFieldDefinition>
  ui?: TableUI
  suggested_indexes?: IndexSuggestion[]
}

export interface TableRow {
  row_id: string
  data: Record<string, any>
  metadata: RowMetadata
}

export interface RowMetadata {
  tenant_id: string
  table_id: string
  user_id: string
  created_at: number
  updated_at: number
  version: number
  is_deleted: boolean
}

export interface CreateRowRequest {
  data: Record<string, any>
}

export interface UpdateRowRequest {
  data: Record<string, any>
}

export interface PatchRowRequest {
  data: Record<string, any>
}

export interface BulkCreateRequest {
  rows: Array<{ data: Record<string, any> }>
}

export interface BulkUpdateRequest {
  updates: Array<{
    row_id: string
    data: Record<string, any>
  }>
}

export interface BulkDeleteRequest {
  row_ids: string[]
}

export interface BulkOperationResponse {
  operation: 'create' | 'update' | 'delete'
  success_count: number
  error_count: number
  errors: BulkRowError[]
  created_ids?: string[]
  updated_ids?: string[]
  deleted_ids?: string[]
  idempotency_key?: string
}

export interface BulkRowError {
  row_index: number
  row_id: string | null
  error_code: string
  error_message: string
  field_errors?: Record<string, string>
  data?: Record<string, any>
}

export interface QueryRequest {
  conditions?: QueryCondition[]
  search_query?: string
  sort?: Record<string, 'asc' | 'desc'>
  limit?: number
  skip?: number
  cursor?: string
  fields?: string[]
  exclude_meta?: boolean
}

export interface QueryCondition {
  field: string
  operator: 'eq' | 'ne' | 'gt' | 'gte' | 'lt' | 'lte' | 'in' | 'nin' | 'contains' | 'regex'
  value: any
}

export interface QueryResponse {
  rows: Record<string, any>[]
  total: number
  page: number
  page_size: number
  has_more?: boolean
  next_cursor?: string
  fields_projected?: string[]
}

export interface ImportPreviewRequest {
  file_content: string // Base64 encoded
  file_name: string
  format: 'csv' | 'tsv' | 'json' | 'xlsx' | 'docx'
  delimiter?: string
  has_header?: boolean
  encoding?: string
  max_preview_rows?: number
  sheet_name?: string // For Excel files
  table_name?: string // For JSON files
  auto_detect_types?: boolean
  sample_size?: number
}

export interface ImportPreviewResponse {
  preview_rows: Record<string, any>[]
  detected_fields: DetectedField[]
  total_rows_estimated: number
  file_info: {
    size_bytes: number
    encoding: string
    delimiter: string
    sheet_names?: string[] // For Excel files
    table_names?: string[] // For JSON files
    has_multiple_sheets?: boolean
    has_multiple_tables?: boolean
  }
  validation_summary: {
    valid_rows: number
    invalid_rows: number
    duplicate_rows: number
    empty_rows: number
  }
  suggested_mapping: Record<string, string>
  import_limits: {
    max_file_size_mb: number
    max_rows_per_import: number
    max_preview_rows: number
  }
  warnings: Array<{
    type: 'encoding' | 'delimiter' | 'data_type' | 'missing_values' | 'duplicates'
    message: string
    severity: 'low' | 'medium' | 'high'
    affected_rows?: number[]
  }>
  suggestions: Array<{
    type: 'field_mapping' | 'data_cleaning' | 'schema_optimization' | 'performance'
    message: string
    action?: string
    priority: 'low' | 'medium' | 'high'
  }>
  data_quality: {
    completeness_score: number // 0-100
    consistency_score: number // 0-100
    accuracy_score: number // 0-100
    overall_score: number // 0-100
  }
}

export interface DetectedField {
  field_name: string
  detected_type: string
  confidence: number
  sample_values: string[]
  validation_errors: string[]
  statistics: {
    null_count: number
    unique_count: number
    duplicate_count: number
    min_length?: number
    max_length?: number
    avg_length?: number
    numeric_stats?: {
      min?: number
      max?: number
      avg?: number
      median?: number
    }
    date_stats?: {
      earliest?: string
      latest?: string
      format_patterns?: string[]
    }
  }
  suggested_options?: Array<{ value: string; label: string }> // For select fields
  transformation_suggestions?: Array<{
    type: 'trim' | 'lowercase' | 'uppercase' | 'regex_replace' | 'date_parse' | 'number_parse'
    description: string
    confidence: number
  }>
  data_quality_issues?: Array<{
    type: 'missing_values' | 'inconsistent_format' | 'outliers' | 'duplicates'
    severity: 'low' | 'medium' | 'high'
    description: string
    affected_count: number
  }>
}

export interface ImportExecuteRequest {
  file_content: string // Base64 encoded
  file_name: string
  format: 'csv' | 'tsv' | 'json' | 'xlsx' | 'docx'
  field_mapping: Array<{
    import_column: string
    target_field?: string
    create_new_field?: boolean
    new_field_type?: string
    new_field_label?: string
    new_field_options?: Array<{ value: string; label: string }> // For select fields
    transformation?: {
      type: 'trim' | 'lowercase' | 'uppercase' | 'regex_replace' | 'date_parse' | 'number_parse'
      params?: Record<string, any>
    }
    validation_rules?: {
      required?: boolean
      min_length?: number
      max_length?: number
      pattern?: string
      custom_validator?: string
    }
  }>
  delimiter?: string
  has_header?: boolean
  encoding?: string
  skip_invalid_rows?: boolean
  batch_size?: number
  sheet_name?: string // For Excel files
  table_name?: string // For JSON files
  skip_rows?: number
  max_rows?: number
  options: {
    create_missing_fields: boolean
    update_existing_fields: boolean
    skip_invalid_rows: boolean
    validate_data_types: boolean
    auto_trim_whitespace: boolean
    handle_duplicates: 'skip' | 'update' | 'error'
    preserve_original_formatting: boolean
    auto_detect_types: boolean
  }
}

export interface ImportExecuteResponse {
  import_job_id: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  estimated_rows: number
  created_at: number
  idempotency_key?: string
}

export interface ImportStatusResponse {
  import_job_id: string
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled'
  progress: {
    total_rows: number
    processed_rows: number
    successful_rows: number
    failed_rows: number
    current_stage: 'parsing' | 'validating' | 'mapping' | 'importing' | 'finalizing'
    stage_progress: number // 0-100
    estimated_remaining_seconds?: number
    current_batch?: number
    total_batches?: number
  }
  result?: {
    successful_rows: number
    failed_rows: number
    created_fields: Array<{
      field_id: string
      field_name: string
      field_type: string
      field_label: string
      field_options?: Array<{ value: string; label: string }>
    }>
    updated_fields: Array<{
      field_id: string
      field_name: string
      changes: string[]
      old_type?: string
      new_type?: string
    }>
    errors: Array<{
      row_index: number
      error_message: string
      error_code: string
      field_errors?: Record<string, string>
      data?: Record<string, any>
      severity: 'low' | 'medium' | 'high'
    }>
    warnings: Array<{
      type: 'data_quality' | 'performance' | 'compatibility' | 'validation'
      message: string
      affected_rows: number[]
      severity: 'low' | 'medium' | 'high'
    }>
    statistics: {
      processing_time_seconds: number
      rows_per_second: number
      memory_usage_mb: number
      peak_memory_usage_mb: number
      cpu_usage_percent: number
    }
    data_quality_report: {
      completeness_score: number
      consistency_score: number
      accuracy_score: number
      overall_score: number
      issues_found: number
      issues_resolved: number
    }
  }
  created_at: string
  updated_at: string
  started_at?: string
  completed_at?: string
  cancelled_at?: string
  error?: {
    code: string
    message: string
    details?: any
    retry_after?: number
  }
  queue_info?: {
    position: number
    estimated_start_time: string
    priority: 'low' | 'normal' | 'high'
  }
}

export interface ImportError {
  row_index: number
  error_code: string
  error_message: string
  field_errors?: Record<string, string>
  data?: Record<string, any>
}

// API Client Functions
export class TablesAPI {
  // Schema Management
  static async createTable(data: UICreateTableRequest): Promise<TableSchema> {
    // Map field types from UI types to backend format
    const mappedData = {
      ...data,
      properties: Object.fromEntries(
        Object.entries(data.properties).map(([fieldName, fieldDef]) => [
          fieldName,
          {
            type: FIELD_TYPE_MAP[fieldDef.type as keyof typeof FIELD_TYPE_MAP] || fieldDef.type,
            required: fieldDef.required,
            display_name: fieldDef.label,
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
    }
    
    return apiClient.post('/api/v1/tables/schemas/tables', mappedData)
  }

  static async getTableSchema(tableId: string): Promise<TableSchema> {
    return apiClient.get(`/api/v1/tables/schemas/tables/${tableId}`)
  }

  static async updateTableSchema(
    tableId: string, 
    data: UpdateTableRequest, 
    expectedVersion?: number
  ): Promise<TableSchema> {
    const headers = expectedVersion ? { 'If-Match': expectedVersion.toString() } : {}
    return apiClient.put(`/api/v1/tables/schemas/tables/${tableId}`, data, { headers })
  }

  static async patchTableSchema(
    tableId: string, 
    data: PatchTableRequest, 
    expectedVersion?: number
  ): Promise<TableSchema> {
    const headers = expectedVersion ? { 'If-Match': expectedVersion.toString() } : {}
    
    // Transform frontend data to backend format
    const backendData: any = {
      ...(data.table_name && { table_name: data.table_name }),
      ...(data.description && { description: data.description }),
      ...(data.ui && { ui: data.ui }),
    }
    
    // Handle properties/fields transformation
    if (data.fields_to_add) {
      backendData.properties = { ...(backendData.properties || {}), ...data.fields_to_add }
    }
    if (data.fields_to_update) {
      backendData.properties = { ...(backendData.properties || {}), ...data.fields_to_update }
    }
    if (data.fields_to_remove) {
      // For removal, we need to send the current properties minus the removed ones
      // This will be handled by the backend
      backendData.fields_to_remove = data.fields_to_remove
    }
    
    return apiClient.patch(`/api/v1/tables/schemas/tables/${tableId}`, backendData, { headers })
  }

  static async deleteTable(tableId: string): Promise<void> {
    return apiClient.delete(`/api/v1/tables/schemas/tables/${tableId}`)
  }

  static async listTables(limit = 50, skip = 0): Promise<{
    tables: TableSchema[]
    total: number
    page: number
    page_size: number
  }> {
    return apiClient.get(`/api/v1/tables/schemas/tables?limit=${limit}&skip=${skip}`)
  }

  // Data Operations
  static async createRow(tableId: string, data: CreateRowRequest): Promise<TableRow> {
    return apiClient.post(`/api/v1/tables/data/tables/${tableId}/rows`, data)
  }

  static async getRow(tableId: string, rowId: string): Promise<TableRow> {
    return apiClient.get(`/api/v1/tables/data/tables/${tableId}/rows/${rowId}`)
  }

  static async updateRow(
    tableId: string, 
    rowId: string, 
    data: UpdateRowRequest, 
    expectedVersion?: number
  ): Promise<TableRow> {
    const headers = expectedVersion ? { 'If-Match': expectedVersion.toString() } : {}
    return apiClient.put(`/api/v1/tables/data/tables/${tableId}/rows/${rowId}`, data, { headers })
  }

  static async patchRow(
    tableId: string, 
    rowId: string, 
    data: PatchRowRequest, 
    expectedVersion?: number
  ): Promise<TableRow> {
    const headers = expectedVersion ? { 'If-Match': expectedVersion.toString() } : {}
    return apiClient.patch(`/api/v1/tables/data/tables/${tableId}/rows/${rowId}`, data, { headers })
  }

  static async deleteRow(tableId: string, rowId: string): Promise<void> {
    return apiClient.delete(`/api/v1/tables/data/tables/${tableId}/rows/${rowId}`)
  }

  static async queryTable(tableId: string, query: QueryRequest): Promise<QueryResponse> {
    return apiClient.post(`/api/v1/tables/data/tables/${tableId}/query`, query)
  }

  // Bulk Operations
  static async bulkCreateRows(
    tableId: string, 
    data: BulkCreateRequest, 
    idempotencyKey?: string
  ): Promise<BulkOperationResponse> {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}
    return apiClient.post(`/api/v1/tables/data/tables/${tableId}/rows/bulk`, data, { headers })
  }

  static async bulkUpdateRows(
    tableId: string, 
    data: BulkUpdateRequest, 
    idempotencyKey?: string
  ): Promise<BulkOperationResponse> {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}
    return apiClient.put(`/api/v1/tables/data/tables/${tableId}/rows/bulk`, data, { headers })
  }

  static async bulkDeleteRows(
    tableId: string, 
    data: BulkDeleteRequest, 
    idempotencyKey?: string
  ): Promise<BulkOperationResponse> {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}
    return apiClient.delete(`/api/v1/tables/data/tables/${tableId}/rows/bulk`, data, { headers })
  }

  // Import Operations
  static async importPreview(
    _tableId: string, 
    data: ImportPreviewRequest
  ): Promise<ImportPreviewResponse> {
    return apiClient.post(`/api/v1/tables/import/preview`, data)
  }

  static async importExecute(
    tableId: string, 
    data: ImportExecuteRequest, 
    idempotencyKey?: string
  ): Promise<ImportExecuteResponse> {
    const headers = idempotencyKey ? { 'Idempotency-Key': idempotencyKey } : {}
    return apiClient.post(`/api/v1/tables/import/execute?table_id=${tableId}`, data, { headers })
  }

  static async getImportStatus(importJobId: string): Promise<ImportStatusResponse> {
    return apiClient.get(`/api/v1/tables/import/status/${importJobId}`)
  }
}

// Utility functions
export function generateIdempotencyKey(operation: string, tableId?: string): string {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
  const random = Math.random().toString(36).substring(2, 8)
  return `${operation}_${tableId || 'unknown'}_${timestamp}_${random}`
}

export function normalizeSelectOptions(options: (string | SelectOption)[]): SelectOption[] {
  return options.map((option, index) => {
    if (typeof option === 'string') {
      return {
        value: option.toLowerCase().replace(/[^a-z0-9]/g, '_'),
        label: option
      }
    }
    return option
  })
}

export function validateSelectOptions(options: SelectOption[]): { valid: boolean; errors: string[] } {
  const errors: string[] = []
  
  if (!Array.isArray(options)) {
    errors.push('Options must be an array')
    return { valid: false, errors }
  }

  const values = new Set<string>()
  
  options.forEach((option, index) => {
    if (!option || typeof option !== 'object') {
      errors.push(`Option ${index} must be an object`)
      return
    }
    
    if (!option.value || typeof option.value !== 'string') {
      errors.push(`Option ${index} must have a non-empty string value`)
    } else if (values.has(option.value.toLowerCase())) {
      errors.push(`Option ${index} has duplicate value: ${option.value}`)
    } else {
      values.add(option.value.toLowerCase())
    }
    
    if (!option.label || typeof option.label !== 'string') {
      errors.push(`Option ${index} must have a non-empty string label`)
    }
  })

  return { valid: errors.length === 0, errors }
}
