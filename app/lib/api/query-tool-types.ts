export interface QueryTool {
  query_id: string;
  name: string;
  description: string;
  table_id: string;
  query_type: 'search' | 'filter' | 'aggregation' | 'export' | 'analytics';
  status: 'draft' | 'active' | 'archived';
  version: number;
  queryable_properties: string[];
  returnable_properties?: string[] | null; // null means all properties
  query_logic: {
    type: string;
    conditions?: Array<{
      property: string;
      operator: string;
      value: any;
    }>;
    search_fields?: string[];
    search_term?: string | null;
    aggregation_pipeline?: any[] | null;
    sort?: any | null;
    limit?: number | null;
    skip?: number | null;
  };
  permissions: {
    roles: string[];
    tenants: string[];
    users: string[];
    public: boolean;
  };
  tags: string[];
  created_at: string;
  updated_at: string;
  created_by: string;
  updated_by: string;
  usage_count: number;
  last_used?: string | null;
  input_schema?: any;
  output_schema?: any;
}

export interface CreateQueryToolRequest {
  name: string;
  description: string;
  table_id: string;
  query_type: 'search' | 'filter' | 'aggregation' | 'export' | 'analytics';
  queryable_properties: string[];
  returnable_properties?: string[];
  query_logic: {
    type: string;
    search_fields?: string[];
    search_term?: string;
    conditions?: Array<{
      field: string;
      operator: string;
      value: any;
      required?: boolean;
    }>;
    aggregation_pipeline?: any[];
    sort?: Record<string, string>;
    limit?: number;
    skip?: number;
  };
  permissions: {
    roles: string[];
    tenants: string[];
    public: boolean;
  };
  tags: string[];
}

export interface UpdateQueryToolRequest {
  name?: string;
  description?: string;
  query_type?: 'search' | 'filter' | 'aggregation' | 'export' | 'analytics';
  queryable_properties?: string[];
  returnable_properties?: string[] | null;
  query_logic?: {
    query_type?: string;
    search_properties?: string[];
    conditions?: Array<{
      property: string;
      operator: string;
      value: any;
    }>;
    pipeline?: any[];
  };
  permissions?: string[];
  tags?: string[];
  status?: 'draft' | 'active' | 'archived';
  is_public?: boolean;
}

export interface ExecuteQueryToolRequest {
  parameters: Record<string, any>;
  limit?: number;
  skip?: number;
}

export interface ExecuteQueryToolResponse {
  query_id: string;
  query_name: string;
  results: any[];
  total: number;
  execution_time_ms: number;
  parameters_used: Record<string, any>;
  page: number;
  page_size: number;
  has_more: boolean;
}

export interface QueryToolResponse {
  message: string;
  config_id?: string;
  query_id?: string;
  data?: QueryTool;
}

export interface QueryToolsListResponse {
  queries: QueryTool[];
  total: number;
  page: number;
  page_size: number;
}
