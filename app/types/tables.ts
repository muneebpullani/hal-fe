// Table Schema Types
export interface TableField {
  type: 'text' | 'email' | 'number' | 'select' | 'date' | 'boolean' | 'url';
  required: boolean;
  label: string;
  placeholder?: string;
  validation?: {
    min_length?: number;
    max_length?: number;
    min?: number;
    max?: number;
    pattern?: string;
  };
  options?: Array<{ value: string; label: string }>; // For select fields
}

export interface TableSchema {
  table_id: string;
  table_name: string;
  description: string;
  tenant_id: string;
  user_id: string;
  fields: Record<string, TableField>;
  ui: {
    display_order: string[];
    hidden_fields: string[];
    field_groups: Record<string, string[]>;
  };
  suggested_indexes: Array<{
    field: string;
    unique?: boolean;
    type?: string;
  }>;
  created_at: number;
  updated_at: number;
  version: number;
}

export interface TableListItem {
  table_id: string;
  table_name: string;
  description: string;
  tenant_id: string;
  user_id: string;
  field_count: number;
  row_count: number;
  created_at: number;
  updated_at: number;
  version: number;
}

// Table Data Types
export interface TableRow {
  row_id: string;
  data: Record<string, any>;
  metadata: {
    tenant_id: string;
    table_id: string;
    user_id: string;
    created_at: number;
    updated_at: number;
    version: number;
    is_deleted: boolean;
  };
}

export interface TableQueryRequest {
  filters?: Record<string, any>;
  search?: string;
  sort?: Array<{ field: string; direction: 'asc' | 'desc' }>;
  limit?: number;
  offset?: number;
  include_metadata?: boolean;
}

export interface TableQueryResponse {
  results: Array<{
    row_id: string;
    data: Record<string, any>;
  }>;
  total: number;
  limit: number;
  offset: number;
  filters_applied?: Record<string, any>;
  search_applied?: string;
  execution_time_ms: number;
}

// Bulk Operations
export interface BulkCreateRequest {
  rows: Array<{ data: Record<string, any> }>;
}

export interface BulkUpdateRequest {
  updates: Array<{
    row_id: string;
    data: Record<string, any>;
  }>;
}

export interface BulkDeleteRequest {
  row_ids: string[];
}

export interface BulkOperationResponse {
  success_count: number;
  error_count: number;
  results: Array<{
    row_id: string;
    status: 'created' | 'updated' | 'deleted' | 'error';
    data?: Record<string, any>;
    error?: string;
  }>;
  errors: Array<{
    row_id?: string;
    error: string;
  }>;
}

// Table Creation Types
export interface CreateTableRequest {
  table_name: string;
  description: string;
  fields: Record<string, TableField>;
  ui: {
    display_order: string[];
    hidden_fields: string[];
    field_groups: Record<string, string[]>;
  };
  suggested_indexes: Array<{
    field: string;
    unique?: boolean;
    type?: string;
  }>;
}

export interface UpdateTableRequest {
  description?: string;
  fields?: Record<string, TableField>;
  ui?: {
    display_order?: string[];
    hidden_fields?: string[];
    field_groups?: Record<string, string[]>;
  };
  suggested_indexes?: Array<{
    field: string;
    unique?: boolean;
    type?: string;
  }>;
}

// Agent Interface Types
export interface AgentTableInfo {
  table_id: string;
  table_name: string;
  description: string;
  record_count: number;
  is_active: boolean;
  last_updated: number;
}

export interface AgentTableSchema {
  table_name: string;
  fields: Array<{
    name: string;
    type: string;
    required: boolean;
    label: string;
    options?: Array<{ value: string; label: string }>;
  }>;
  total_records: number;
}

export interface AgentQueryRequest {
  query: {
    filters?: Record<string, any>;
    search?: string;
  };
  limit?: number;
  offset?: number;
  include_metadata?: boolean;
  agent_id?: string;
}

export interface AgentQueryResponse {
  results: Array<Record<string, any>>;
  total: number;
  table_id: string;
  query_applied: {
    filters?: Record<string, any>;
    search?: string;
  };
  execution_time_ms: number;
}
