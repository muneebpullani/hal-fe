export const PROPERTIES_ENDPOINTS = {
  // Property Management - Core Operations
  ADD: (tableId: string) => `/api/v1/tables/schemas/tables/${tableId}/properties`,
  UPDATE: (tableId: string, propertyName: string) => `/api/v1/tables/schemas/tables/${tableId}/properties/${propertyName}`,
  PATCH: (tableId: string, propertyName: string) => `/api/v1/tables/schemas/tables/${tableId}/properties/${propertyName}`,
  DELETE: (tableId: string, propertyName: string) => `/api/v1/tables/schemas/tables/${tableId}/properties/${propertyName}`,
  RENAME: (tableId: string, propertyName: string) => `/api/v1/tables/schemas/tables/${tableId}/properties/${propertyName}/rename`,
  
  // Bulk Property Operations (via table schema patch)
  BULK_OPERATIONS: (tableId: string) => `/api/v1/tables/schemas/tables/${tableId}`,
} as const;

export type PropertyEndpoint =
  | ReturnType<typeof PROPERTIES_ENDPOINTS.ADD>
  | ReturnType<typeof PROPERTIES_ENDPOINTS.UPDATE>
  | ReturnType<typeof PROPERTIES_ENDPOINTS.PATCH>
  | ReturnType<typeof PROPERTIES_ENDPOINTS.DELETE>
  | ReturnType<typeof PROPERTIES_ENDPOINTS.RENAME>
  | ReturnType<typeof PROPERTIES_ENDPOINTS.BULK_OPERATIONS>;
