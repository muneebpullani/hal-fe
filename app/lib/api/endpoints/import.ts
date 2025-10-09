export const IMPORT_ENDPOINTS = {
  // Import Preview (no table id needed - lazy creation)
  PREVIEW: () => `/api/v1/tables/import/preview`,
  
  // Import Execute (tableId as query param)
  EXECUTE: (tableId: string) => `/api/v1/tables/import/execute?table_id=${tableId}`,
  
  // Import Status
  STATUS: (importJobId: string) => `/api/v1/tables/import/status/${importJobId}`,
  
  // Import Templates
  TEMPLATES: () => `/api/v1/tables/import/templates`,
  APPLY_TEMPLATE: (tableId: string, templateId: string) => `/api/v1/tables/import/templates/${templateId}?table_id=${tableId}`,
  
  // Import Validation
  VALIDATE: (tableId: string) => `/api/v1/tables/import/validate?table_id=${tableId}`,
  
  // Import History
  HISTORY: (tableId: string) => `/api/v1/tables/import/history?table_id=${tableId}`,
  HISTORY_DETAIL: (tableId: string, importJobId: string) => `/api/v1/tables/import/history/${importJobId}?table_id=${tableId}`,
} as const;

export type ImportEndpoint =
  | ReturnType<typeof IMPORT_ENDPOINTS.PREVIEW>
  | ReturnType<typeof IMPORT_ENDPOINTS.EXECUTE>
  | ReturnType<typeof IMPORT_ENDPOINTS.STATUS>
  | ReturnType<typeof IMPORT_ENDPOINTS.VALIDATE>
