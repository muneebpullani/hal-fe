export const EXPORT_ENDPOINTS = {
  // Table Data Export
  CSV: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/export/csv`,
  JSON: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/export/json`,
  EXCEL: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/export/excel`,
  
  // Export Status
  STATUS: (exportJobId: string) => `/api/v1/tables/export/status/${exportJobId}`,
  
  // Bulk Export
  BULK_CSV: () => `/api/v1/tables/export/bulk/csv`,
  BULK_JSON: () => `/api/v1/tables/export/bulk/json`,
  BULK_EXCEL: () => `/api/v1/tables/export/bulk/excel`,
  
  // Export with filters
  FILTERED_CSV: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/export/csv/filtered`,
  FILTERED_JSON: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/export/json/filtered`,
  FILTERED_EXCEL: (tableId: string) => `/api/v1/tables/data/tables/${tableId}/export/excel/filtered`,
} as const;

export type ExportEndpoint =
  | ReturnType<typeof EXPORT_ENDPOINTS.CSV>
  | ReturnType<typeof EXPORT_ENDPOINTS.JSON>
  | ReturnType<typeof EXPORT_ENDPOINTS.EXCEL>
  | ReturnType<typeof EXPORT_ENDPOINTS.STATUS>
  | ReturnType<typeof EXPORT_ENDPOINTS.BULK_CSV>
  | ReturnType<typeof EXPORT_ENDPOINTS.BULK_JSON>
  | ReturnType<typeof EXPORT_ENDPOINTS.BULK_EXCEL>
  | ReturnType<typeof EXPORT_ENDPOINTS.FILTERED_CSV>
  | ReturnType<typeof EXPORT_ENDPOINTS.FILTERED_JSON>
  | ReturnType<typeof EXPORT_ENDPOINTS.FILTERED_EXCEL>;
