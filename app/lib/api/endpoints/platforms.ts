export const PLATFORM_ENDPOINTS = {
  LIST: () => `/platforms/`,
  DETAIL: (platformId: string) => `/platforms/${platformId}`,
  CREATE: () => `/platforms/`,
  UPDATE: (platformId: string) => `/platforms/${platformId}`,
  DELETE: (platformId: string) => `/platforms/${platformId}`,
  CONNECT: (platformId: string) => `/platforms/${platformId}/connect`,
  DISCONNECT: (platformId: string) => `/platforms/${platformId}/disconnect`,
  SYNC: (platformId: string) => `/platforms/${platformId}/sync`,
  WEBHOOK: (platformId: string) => `/platforms/${platformId}/webhook`,
  SETTINGS: (platformId: string) => `/platforms/${platformId}/settings`,
  STATS: (platformId: string) => `/platforms/${platformId}/status`,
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