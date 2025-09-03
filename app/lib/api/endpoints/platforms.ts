export const PLATFORM_ENDPOINTS = {
  LIST: (tenantId: string) => `/tenants/${tenantId}/platforms`,
  DETAIL: (tenantId: string, platformId: string) => `/tenants/${tenantId}/platforms/${platformId}`,
  CREATE: (tenantId: string) => `/tenants/${tenantId}/platforms`,
  UPDATE: (tenantId: string, platformId: string) => `/tenants/${tenantId}/platforms/${platformId}`,
  DELETE: (tenantId: string, platformId: string) => `/tenants/${tenantId}/platforms/${platformId}`,
  CONNECT: (tenantId: string, platformId: string) => `/tenants/${tenantId}/platforms/${platformId}/connect`,
  DISCONNECT: (tenantId: string, platformId: string) => `/tenants/${tenantId}/platforms/${platformId}/disconnect`,
  SYNC: (tenantId: string, platformId: string) => `/tenants/${tenantId}/platforms/${platformId}/sync`,
  WEBHOOK: (tenantId: string, platformId: string) => `/tenants/${tenantId}/platforms/${platformId}/webhook`,
  SETTINGS: (tenantId: string, platformId: string) => `/tenants/${tenantId}/platforms/${platformId}/settings`,
  STATS: (tenantId: string, platformId: string) => `/tenants/${tenantId}/platforms/${platformId}/stats`,
} as const;

export type PlatformEndpoint = 
  | ReturnType<typeof PLATFORM_ENDPOINTS.LIST>
  | ReturnType<typeof PLATFORM_ENDPOINTS.DETAIL>
  | ReturnType<typeof PLATFORM_ENDPOINTS.CREATE>
  | ReturnType<typeof PLATFORM_ENDPOINTS.UPDATE>
  | ReturnType<typeof PLATFORM_ENDPOINTS.DELETE>
  | ReturnType<typeof PLATFORM_ENDPOINTS.CONNECT>
  | ReturnType<typeof PLATFORM_ENDPOINTS.DISCONNECT>
  | ReturnType<typeof PLATFORM_ENDPOINTS.SYNC>
  | ReturnType<typeof PLATFORM_ENDPOINTS.WEBHOOK>
  | ReturnType<typeof PLATFORM_ENDPOINTS.SETTINGS>
  | ReturnType<typeof PLATFORM_ENDPOINTS.STATS>; 