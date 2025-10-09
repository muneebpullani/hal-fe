export const TABLES_ENDPOINTS = {
  // Schema Management
  SCHEMAS: {
    LIST: () => `/api/v1/tables/schemas/tables`,
    CREATE: () => `/api/v1/tables/schemas/tables`,
    GET: (tableId: string) => `/api/v1/tables/schemas/tables/${tableId}`,
    UPDATE: (tableId: string) => `/api/v1/tables/schemas/tables/${tableId}`,
    DELETE: (tableId: string) => `/api/v1/tables/schemas/tables/${tableId}`,
  },

  // Properties/Fields Management
  PROPERTIES: {
    LIST: (tableId: string) => `/api/v1/tables/schemas/tables/${tableId}/properties`,
    CREATE: (tableId: string) => `/api/v1/tables/schemas/tables/${tableId}/properties`,
    GET: (tableId: string, propertyId: string) => `/api/v1/tables/schemas/tables/${tableId}/properties/${propertyId}`,
    UPDATE: (tableId: string, propertyId: string) => `/api/v1/tables/schemas/tables/${tableId}/properties/${propertyId}`,
    DELETE: (tableId: string, propertyId: string) => `/api/v1/tables/schemas/tables/${tableId}/properties/${propertyId}`,
    
    // Bulk property operations
    BULK_CREATE: (tableId: string) => `/api/v1/tables/schemas/tables/${tableId}/properties/bulk`,
    BULK_UPDATE: (tableId: string) => `/api/v1/tables/schemas/tables/${tableId}/properties/bulk`,
    BULK_DELETE: (tableId: string) => `/api/v1/tables/schemas/tables/${tableId}/properties/bulk`,
  },

  // Data Operations
  DATA: {
    QUERY: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/query`,
    CREATE_ROW: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/rows`,
    GET_ROW: (tableId: string, rowId: string) => `/api/v1/tables/data/tables/${tableId}/rows/${rowId}`,
    UPDATE_ROW: (tableId: string, rowId: string) => `/api/v1/tables/data/tables/${tableId}/rows/${rowId}`,
    DELETE_ROW: (tableId: string, rowId: string) => `/api/v1/tables/data/tables/${tableId}/rows/${rowId}`,
    
    // Bulk Operations
    BULK_CREATE: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/rows/bulk`,
    BULK_UPDATE: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/rows/bulk`,
    BULK_DELETE: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/rows/bulk`,
  },

  // Import Operations
  IMPORT: {
    PREVIEW: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/import/preview`,
    EXECUTE: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/import/execute`,
    STATUS: (importJobId: string) => `/api/v1/tables/import/status/${importJobId}`,
  },

  // Export Operations
  EXPORT: {
    CSV: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/export/csv`,
    JSON: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/export/json`,
    EXCEL: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/export/excel`,
    STATUS: (exportJobId: string) => `/api/v1/tables/export/status/${exportJobId}`,
    
    // Bulk Export
    BULK_CSV: () => `/api/v1/tables/export/bulk/csv`,
    BULK_JSON: () => `/api/v1/tables/export/bulk/json`,
  },

          // Agent Interface
          AGENTS: {
            LIST: () => `/api/v1/tables/agents/tables`,
            GET_SCHEMA: (tableId: string) => `/api/v1/tables/agents/tables/${tableId}/schema`,
            QUERY: (tableId: string) => `/api/v1/tables/agents/tables/${tableId}/query`,
          },

          // Query Tools Management
          QUERY_TOOLS: {
            LIST: () => `/query-configs/`,
            CREATE: () => `/query-configs/`,
            GET: (toolId: string) => `/query-configs/${toolId}`,
            UPDATE: (toolId: string) => `/query-configs/${toolId}`,
            DELETE: (toolId: string) => `/query-configs/${toolId}`,
            EXECUTE: (toolId: string) => `/query-configs/${toolId}/execute`,
          },
} as const;

export type TableEndpoint =
  // Schema endpoints
  | ReturnType<typeof TABLES_ENDPOINTS.SCHEMAS.LIST>
  | ReturnType<typeof TABLES_ENDPOINTS.SCHEMAS.CREATE>
  | ReturnType<typeof TABLES_ENDPOINTS.SCHEMAS.GET>
  | ReturnType<typeof TABLES_ENDPOINTS.SCHEMAS.UPDATE>
  | ReturnType<typeof TABLES_ENDPOINTS.SCHEMAS.DELETE>
  
  // Property endpoints
  | ReturnType<typeof TABLES_ENDPOINTS.PROPERTIES.LIST>
  | ReturnType<typeof TABLES_ENDPOINTS.PROPERTIES.CREATE>
  | ReturnType<typeof TABLES_ENDPOINTS.PROPERTIES.GET>
  | ReturnType<typeof TABLES_ENDPOINTS.PROPERTIES.UPDATE>
  | ReturnType<typeof TABLES_ENDPOINTS.PROPERTIES.DELETE>
  | ReturnType<typeof TABLES_ENDPOINTS.PROPERTIES.BULK_CREATE>
  | ReturnType<typeof TABLES_ENDPOINTS.PROPERTIES.BULK_UPDATE>
  | ReturnType<typeof TABLES_ENDPOINTS.PROPERTIES.BULK_DELETE>
  
  // Data endpoints
  | ReturnType<typeof TABLES_ENDPOINTS.DATA.QUERY>
  | ReturnType<typeof TABLES_ENDPOINTS.DATA.CREATE_ROW>
  | ReturnType<typeof TABLES_ENDPOINTS.DATA.GET_ROW>
  | ReturnType<typeof TABLES_ENDPOINTS.DATA.UPDATE_ROW>
  | ReturnType<typeof TABLES_ENDPOINTS.DATA.DELETE_ROW>
  | ReturnType<typeof TABLES_ENDPOINTS.DATA.BULK_CREATE>
  | ReturnType<typeof TABLES_ENDPOINTS.DATA.BULK_UPDATE>
  | ReturnType<typeof TABLES_ENDPOINTS.DATA.BULK_DELETE>
  
  // Import endpoints
  | ReturnType<typeof TABLES_ENDPOINTS.IMPORT.PREVIEW>
  | ReturnType<typeof TABLES_ENDPOINTS.IMPORT.EXECUTE>
  | ReturnType<typeof TABLES_ENDPOINTS.IMPORT.STATUS>
  
  // Export endpoints
  | ReturnType<typeof TABLES_ENDPOINTS.EXPORT.CSV>
  | ReturnType<typeof TABLES_ENDPOINTS.EXPORT.JSON>
  | ReturnType<typeof TABLES_ENDPOINTS.EXPORT.EXCEL>
  | ReturnType<typeof TABLES_ENDPOINTS.EXPORT.STATUS>
  | ReturnType<typeof TABLES_ENDPOINTS.EXPORT.BULK_CSV>
  | ReturnType<typeof TABLES_ENDPOINTS.EXPORT.BULK_JSON>
  
  // Agent endpoints
  | ReturnType<typeof TABLES_ENDPOINTS.AGENTS.LIST>
  | ReturnType<typeof TABLES_ENDPOINTS.AGENTS.GET_SCHEMA>
  | ReturnType<typeof TABLES_ENDPOINTS.AGENTS.QUERY>;
