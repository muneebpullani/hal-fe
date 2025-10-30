/**
 * Tenant Provider API Endpoints
 * 
 * Defines all API endpoints for tenant model provider management:
 * - CRUD operations for tenant providers
 * - API key testing and validation
 * - Provider status monitoring
 * - Model management per provider
 */

export const TENANT_PROVIDER_ENDPOINTS = {
  // Provider CRUD Operations
  LIST_PROVIDERS: () => `/tenants/providers/`,
  CREATE_PROVIDER: () => `/tenants/providers/`,
  GET_PROVIDER: (provider: string) => `/tenants/providers/${provider}`,
  UPDATE_PROVIDER: (provider: string) => `/tenants/providers/${provider}`,
  DELETE_PROVIDER: (provider: string) => `/tenants/providers/${provider}`,

  // Provider Testing & Validation
  TEST_PROVIDER_KEY: (provider: string) => `/tenants/providers/${provider}/test`,
  GET_PROVIDER_STATUS: (provider: string) => `/tenants/providers/${provider}/status`,

  // Model Management
  GET_PROVIDER_MODELS: (provider: string) => `/tenants/providers/${provider}/models`,
  UPDATE_PROVIDER_MODELS: (provider: string) => `/tenants/providers/${provider}/models`,

  // Model Configuration (from agents endpoints)
  LIST_MODEL_PROVIDERS: () => `/agents/models/providers`,
  LIST_MODELS: (provider?: string) => provider ? `/agents/models/${provider}` : `/agents/models`,
} as const;

// Type for endpoint keys
export type TenantProviderEndpointKey = keyof typeof TENANT_PROVIDER_ENDPOINTS;

// Helper function to get endpoint URL
export const getTenantProviderEndpoint = (
  key: TenantProviderEndpointKey,
  ...params: string[]
): string => {
  const endpoint = TENANT_PROVIDER_ENDPOINTS[key];
  if (typeof endpoint === 'function') {
    return endpoint(params[0]);
  }
  return endpoint;
};
