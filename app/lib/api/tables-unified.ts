import { apiClient } from './client';
import { TABLES_ENDPOINTS } from './endpoints/tables';
import { PROPERTIES_ENDPOINTS } from './endpoints/properties';
import { IMPORT_ENDPOINTS } from './endpoints/import';
import { EXPORT_ENDPOINTS } from './endpoints/export';
import type {
          CreateTableRequest,
          UpdateTableRequest,
          PatchTableRequest,
          TableSchema,
          CreateRowRequest,
          UpdateRowRequest,
          PatchRowRequest,
          QueryRequest,
          QueryResponse,
          BulkCreateRequest,
          BulkUpdateRequest,
          BulkDeleteRequest,
          BulkOperationResponse,
          ImportPreviewRequest,
          ImportPreviewResponse,
          ImportExecuteRequest,
          ImportExecuteResponse,
          ImportStatusResponse,
        } from './tables';
        import type {
          PropertyCreate,
          PropertyUpdate,
          PropertyPatch,
          TableSchemaPatch,
          PropertyResponse,
        } from './property-types';
        import type {
          QueryTool,
          CreateQueryToolRequest,
          UpdateQueryToolRequest,
          ExecuteQueryToolRequest,
          ExecuteQueryToolResponse,
          QueryToolResponse,
          QueryToolsListResponse,
        } from './query-tool-types';

// Property types
export interface CreatePropertyRequest {
  name: string;
  type: string;
  display_name?: string;
  required?: boolean;
  validation_rules?: any;
  options?: Array<{ value: string; label: string }>;
}

export interface UpdatePropertyRequest {
  name?: string;
  type?: string;
  display_name?: string;
  required?: boolean;
  validation_rules?: any;
  options?: Array<{ value: string; label: string }>;
}

export interface BulkPropertyRequest {
  properties: CreatePropertyRequest[];
}

export interface PropertyReorderRequest {
  property_order: string[];
}

// Export types
export interface ExportOptions {
  format?: 'csv' | 'json' | 'excel';
  filters?: Record<string, any>;
  fields?: string[];
  limit?: number;
  offset?: number;
}

export interface ExportResponse {
  export_job_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  download_url?: string;
  created_at: string;
}

export interface ExportStatusResponse {
  export_job_id: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  progress_percentage: number;
  download_url?: string;
  error_message?: string;
  created_at: string;
  completed_at?: string;
}

// Unified Tables API Client
export class TablesAPI {
  // Schema operations
  static schemas = {
    list: (filters?: any) => 
      apiClient.get<TableSchema[]>(TABLES_ENDPOINTS.SCHEMAS.LIST(), { params: filters }),
    
    create: (data: CreateTableRequest) => 
      apiClient.post<TableSchema>(TABLES_ENDPOINTS.SCHEMAS.CREATE(), data),
    
    get: (tableId: string) => 
      apiClient.get<TableSchema>(TABLES_ENDPOINTS.SCHEMAS.GET(tableId)),
    
    update: (tableId: string, data: UpdateTableRequest) => 
      apiClient.put<TableSchema>(TABLES_ENDPOINTS.SCHEMAS.UPDATE(tableId), data),
    
    patch: (tableId: string, data: PatchTableRequest) => 
      apiClient.patch<TableSchema>(TABLES_ENDPOINTS.SCHEMAS.UPDATE(tableId), data),
    
    delete: (tableId: string) => 
      apiClient.delete<void>(TABLES_ENDPOINTS.SCHEMAS.DELETE(tableId)),
  };

  // Property operations
  static properties = {
    add: (tableId: string, data: PropertyCreate) => 
      apiClient.post<PropertyResponse>(PROPERTIES_ENDPOINTS.ADD(tableId), data),
    
    update: (tableId: string, propertyName: string, data: PropertyUpdate) => 
      apiClient.put<PropertyResponse>(PROPERTIES_ENDPOINTS.UPDATE(tableId, propertyName), data),
    
    patch: (tableId: string, propertyName: string, data: PropertyPatch) => 
      apiClient.patch<PropertyResponse>(PROPERTIES_ENDPOINTS.PATCH(tableId, propertyName), { property_config: data }),
    
    rename: (tableId: string, propertyName: string, displayName: string) => 
      apiClient.post<{ message: string }>(PROPERTIES_ENDPOINTS.RENAME(tableId, propertyName), { display_name: displayName }),
    
    delete: (tableId: string, propertyName: string) => 
      apiClient.delete<PropertyResponse>(PROPERTIES_ENDPOINTS.DELETE(tableId, propertyName)),
    
    bulkOperations: (tableId: string, data: TableSchemaPatch) => 
      apiClient.patch<PropertyResponse>(PROPERTIES_ENDPOINTS.BULK_OPERATIONS(tableId), data),
  };

  // Data operations
  static data = {
    query: (tableId: string, query: QueryRequest) => 
      apiClient.post<QueryResponse>(TABLES_ENDPOINTS.DATA.QUERY(tableId), query),
    
    createRow: (tableId: string, data: CreateRowRequest) => 
      apiClient.post<any>(TABLES_ENDPOINTS.DATA.CREATE_ROW(tableId), data),
    
    getRow: (tableId: string, rowId: string) => 
      apiClient.get<any>(TABLES_ENDPOINTS.DATA.GET_ROW(tableId, rowId)),
    
    updateRow: (tableId: string, rowId: string, data: UpdateRowRequest) => 
      apiClient.put<any>(TABLES_ENDPOINTS.DATA.UPDATE_ROW(tableId, rowId), data),
    
    patchRow: (tableId: string, rowId: string, data: PatchRowRequest) => 
      apiClient.patch<any>(TABLES_ENDPOINTS.DATA.UPDATE_ROW(tableId, rowId), data),
    
    deleteRow: (tableId: string, rowId: string) => 
      apiClient.delete<void>(TABLES_ENDPOINTS.DATA.DELETE_ROW(tableId, rowId)),
    
    bulkCreate: (tableId: string, data: BulkCreateRequest) => 
      apiClient.post<BulkOperationResponse>(TABLES_ENDPOINTS.DATA.BULK_CREATE(tableId), data),
    
    bulkUpdate: (tableId: string, data: BulkUpdateRequest) => 
      apiClient.put<BulkOperationResponse>(TABLES_ENDPOINTS.DATA.BULK_UPDATE(tableId), data),
    
    bulkDelete: (tableId: string, rowIds: string[]) => 
      apiClient.delete<BulkOperationResponse>(TABLES_ENDPOINTS.DATA.BULK_DELETE(tableId), { 
        data: { row_ids: rowIds } 
      }),
  };

  // Import operations
  static import = {
    preview: (tableId: string, data: ImportPreviewRequest) => 
      apiClient.post<ImportPreviewResponse>(IMPORT_ENDPOINTS.PREVIEW(), data),
    
    execute: (tableId: string, data: ImportExecuteRequest) => 
      apiClient.post<ImportExecuteResponse>(IMPORT_ENDPOINTS.EXECUTE(tableId), data),
    
    getStatus: (importJobId: string) => 
      apiClient.get<ImportStatusResponse>(IMPORT_ENDPOINTS.STATUS(importJobId)),
    
    getTemplates: () => 
      apiClient.get<any[]>(IMPORT_ENDPOINTS.TEMPLATES()),
    
    applyTemplate: (tableId: string, templateId: string, data: any) => 
      apiClient.post<any>(IMPORT_ENDPOINTS.APPLY_TEMPLATE(tableId, templateId), data),
    
    validate: (tableId: string, data: any) => 
      apiClient.post<any>(IMPORT_ENDPOINTS.VALIDATE(tableId), data),
    
    getHistory: (tableId: string) => 
      apiClient.get<any[]>(IMPORT_ENDPOINTS.HISTORY(tableId)),
    
    getHistoryDetail: (tableId: string, importJobId: string) => 
      apiClient.get<any>(IMPORT_ENDPOINTS.HISTORY_DETAIL(tableId, importJobId)),
  };

  // Export operations
  static export = {
    csv: (tableId: string, options?: ExportOptions) => 
      apiClient.get<ExportResponse>(EXPORT_ENDPOINTS.CSV(tableId), { params: options }),
    
    json: (tableId: string, options?: ExportOptions) => 
      apiClient.get<ExportResponse>(EXPORT_ENDPOINTS.JSON(tableId), { params: options }),
    
    excel: (tableId: string, options?: ExportOptions) => 
      apiClient.get<ExportResponse>(EXPORT_ENDPOINTS.EXCEL(tableId), { params: options }),
    
    getStatus: (exportJobId: string) => 
      apiClient.get<ExportStatusResponse>(EXPORT_ENDPOINTS.STATUS(exportJobId)),
    
    bulkCsv: (tableIds: string[], options?: ExportOptions) => 
      apiClient.post<ExportResponse>(EXPORT_ENDPOINTS.BULK_CSV(), { 
        data: { table_ids: tableIds, ...options } 
      }),
    
    bulkJson: (tableIds: string[], options?: ExportOptions) => 
      apiClient.post<ExportResponse>(EXPORT_ENDPOINTS.BULK_JSON(), { 
        data: { table_ids: tableIds, ...options } 
      }),
    
    filteredCsv: (tableId: string, filters: Record<string, any>, options?: ExportOptions) => 
      apiClient.post<ExportResponse>(EXPORT_ENDPOINTS.FILTERED_CSV(tableId), { 
        data: { filters, ...options } 
      }),
    
    filteredJson: (tableId: string, filters: Record<string, any>, options?: ExportOptions) => 
      apiClient.post<ExportResponse>(EXPORT_ENDPOINTS.FILTERED_JSON(tableId), { 
        data: { filters, ...options } 
      }),
    
    filteredExcel: (tableId: string, filters: Record<string, any>, options?: ExportOptions) => 
      apiClient.post<ExportResponse>(EXPORT_ENDPOINTS.FILTERED_EXCEL(tableId), { 
        data: { filters, ...options } 
      }),
  };

  // Agent operations
  static agents = {
    list: () => 
      apiClient.get<any[]>(TABLES_ENDPOINTS.AGENTS.LIST()),
    
    getSchema: (tableId: string) => 
      apiClient.get<any>(TABLES_ENDPOINTS.AGENTS.GET_SCHEMA(tableId)),
    
    query: (tableId: string, query: QueryRequest) => 
      apiClient.post<QueryResponse>(TABLES_ENDPOINTS.AGENTS.QUERY(tableId), query),
  };

  // Query Tools operations
  static queryTools = {
    list: (tableId: string) => 
      apiClient.get<QueryToolsListResponse>(TABLES_ENDPOINTS.QUERY_TOOLS.LIST(), { params: { table_id: tableId } }),
    create: (tableId: string, data: CreateQueryToolRequest) => {
      console.log('🔍 DEBUG: TablesAPI.queryTools.create called');
      console.log('🔍 DEBUG: tableId:', tableId);
      console.log('🔍 DEBUG: data:', data);
      console.log('🔍 DEBUG: endpoint:', TABLES_ENDPOINTS.QUERY_TOOLS.CREATE());
      console.log('🔍 DEBUG: request payload:', { ...data, table_id: tableId });
      return apiClient.post<QueryToolResponse>(TABLES_ENDPOINTS.QUERY_TOOLS.CREATE(), { ...data, table_id: tableId });
    },
    get: (tableId: string, toolId: string) => 
      apiClient.get<QueryToolResponse>(TABLES_ENDPOINTS.QUERY_TOOLS.GET(toolId), { params: { table_id: tableId } }),
    update: (tableId: string, toolId: string, data: UpdateQueryToolRequest) => 
      apiClient.put<QueryToolResponse>(TABLES_ENDPOINTS.QUERY_TOOLS.UPDATE(toolId), { ...data, table_id: tableId }),
    delete: (tableId: string, toolId: string) => 
      apiClient.delete<QueryToolResponse>(TABLES_ENDPOINTS.QUERY_TOOLS.DELETE(toolId), { params: { table_id: tableId } }),
    execute: (tableId: string, toolId: string, data: ExecuteQueryToolRequest) => 
      apiClient.post<ExecuteQueryToolResponse>(TABLES_ENDPOINTS.QUERY_TOOLS.EXECUTE(toolId), { 
        ...data, 
        table_id: tableId,
        query_id: toolId 
      }),
  };
}
