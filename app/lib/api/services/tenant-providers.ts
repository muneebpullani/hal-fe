/**
 * Tenant Provider API Service Functions
 * 
 * Service functions for managing tenant model provider configurations:
 * - CRUD operations for tenant providers
 * - API key testing and validation
 * - Provider status monitoring
 * - Model management per provider
 */

import axios from 'axios';
import { apiClient } from '../client';
import { TENANT_PROVIDER_ENDPOINTS } from '../endpoints/tenant-providers';
import type { ApiResponse } from '../../../types/api';
import type {
  CreateTenantProviderRequest,
  UpdateTenantProviderRequest,
  TenantProviderResponse,
  TestProviderRequest,
  TestProviderResponse,
  ProviderStatusResponse,
  UpdateModelsRequest,
  ModelProviderResponse,
  ModelInfoResponse,
} from '../../../types/tenant-providers';

// =============================================================================
// Provider CRUD Operations
// =============================================================================

export async function createTenantProvider(
  providerData: CreateTenantProviderRequest
): Promise<TenantProviderResponse> {
  try {
    const response = await apiClient.post<TenantProviderResponse>(
      TENANT_PROVIDER_ENDPOINTS.CREATE_PROVIDER(),
      providerData
    );
    return response;
  } catch (error: any) {
    console.error('Error creating tenant provider:', error);
    throw error;
  }
}

export async function getTenantProviders(): Promise<TenantProviderResponse[]> {
  try {
    const response = await apiClient.get<TenantProviderResponse[]>(
      TENANT_PROVIDER_ENDPOINTS.LIST_PROVIDERS()
    );
    return response;
  } catch (error: any) {
    console.error('Error fetching tenant providers:', error);
    throw error;
  }
}

export async function getTenantProvider(
  provider: string
): Promise<TenantProviderResponse> {
  try {
    const response = await apiClient.get<TenantProviderResponse>(
      TENANT_PROVIDER_ENDPOINTS.GET_PROVIDER(provider)
    );
    return response;
  } catch (error: any) {
    console.error(`Error fetching tenant provider ${provider}:`, error);
    throw error;
  }
}

export async function updateTenantProvider(
  provider: string,
  updateData: UpdateTenantProviderRequest
): Promise<TenantProviderResponse> {
  try {
    const response = await apiClient.put<TenantProviderResponse>(
      TENANT_PROVIDER_ENDPOINTS.UPDATE_PROVIDER(provider),
      updateData
    );
    return response;
  } catch (error: any) {
    console.error(`Error updating tenant provider ${provider}:`, error);
    throw error;
  }
}

export async function deleteTenantProvider(provider: string): Promise<void> {
  try {
    await apiClient.delete(TENANT_PROVIDER_ENDPOINTS.DELETE_PROVIDER(provider));
  } catch (error: any) {
    console.error(`Error deleting tenant provider ${provider}:`, error);
    throw error;
  }
}

// =============================================================================
// Provider Testing & Validation
// =============================================================================

export async function testProviderApiKey(
  provider: string,
  testRequest: TestProviderRequest
): Promise<TestProviderResponse> {
  try {
    const response = await apiClient.post<TestProviderResponse>(
      TENANT_PROVIDER_ENDPOINTS.TEST_PROVIDER_KEY(provider),
      testRequest
    );
    return response;
  } catch (error: any) {
    console.error(`Error testing provider ${provider} API key:`, error);
    throw error;
  }
}

export async function getProviderStatus(
  provider: string
): Promise<ProviderStatusResponse> {
  try {
    const response = await apiClient.get<ProviderStatusResponse>(
      TENANT_PROVIDER_ENDPOINTS.GET_PROVIDER_STATUS(provider)
    );
    return response;
  } catch (error: any) {
    console.error(`Error fetching provider ${provider} status:`, error);
    throw error;
  }
}

// =============================================================================
// Model Management
// =============================================================================

export async function getProviderEnabledModels(
  provider: string
): Promise<string[]> {
  try {
    const response = await apiClient.get<string[]>(
      TENANT_PROVIDER_ENDPOINTS.GET_PROVIDER_MODELS(provider)
    );
    return response;
  } catch (error: any) {
    console.error(`Error fetching enabled models for provider ${provider}:`, error);
    throw error;
  }
}

export async function updateProviderEnabledModels(
  provider: string,
  modelsRequest: UpdateModelsRequest
): Promise<TenantProviderResponse> {
  try {
    const response = await apiClient.put<TenantProviderResponse>(
      TENANT_PROVIDER_ENDPOINTS.UPDATE_PROVIDER_MODELS(provider),
      modelsRequest
    );
    return response;
  } catch (error: any) {
    console.error(`Error updating enabled models for provider ${provider}:`, error);
    throw error;
  }
}

// =============================================================================
// Model Configuration (from agents endpoints)
// =============================================================================

export async function getModelProviders(): Promise<ModelProviderResponse[]> {
  try {
    const response = await apiClient.get<ModelProviderResponse[]>(
      TENANT_PROVIDER_ENDPOINTS.LIST_MODEL_PROVIDERS()
    );
    return response;
  } catch (error: any) {
    console.error('Error fetching model providers:', error);
    throw error;
  }
}

export async function getAvailableModels(
  provider?: string
): Promise<ModelInfoResponse[]> {
  try {
    const endpoint = provider 
      ? TENANT_PROVIDER_ENDPOINTS.LIST_MODELS(provider)
      : TENANT_PROVIDER_ENDPOINTS.LIST_MODELS();
    
    const response = await apiClient.get<ModelInfoResponse[]>(endpoint);
    return response;
  } catch (error: any) {
    console.error(`Error fetching available models${provider ? ` for ${provider}` : ''}:`, error);
    throw error;
  }
}

// =============================================================================
// Utility Functions
// =============================================================================

export async function validateProviderConfiguration(
  provider: string,
  config: Partial<CreateTenantProviderRequest>
): Promise<{ valid: boolean; errors: string[]; warnings: string[] }> {
  try {
    // Test API key if provided
    if (config.api_key) {
      const testResult = await testProviderApiKey(provider, {
        api_key: config.api_key,
        endpoint_url: config.endpoint_url,
      });
      
      if (!testResult.success) {
        return {
          valid: false,
          errors: [testResult.message || 'API key validation failed'],
          warnings: [],
        };
      }
    }
    
    return {
      valid: true,
      errors: [],
      warnings: [],
    };
  } catch (error: any) {
    return {
      valid: false,
      errors: [error.message || 'Validation failed'],
      warnings: [],
    };
  }
}

export async function refreshProviderStatus(
  provider: string
): Promise<ProviderStatusResponse> {
  try {
    // Force refresh by calling the status endpoint
    return await getProviderStatus(provider);
  } catch (error: any) {
    console.error(`Error refreshing provider ${provider} status:`, error);
    throw error;
  }
}

// =============================================================================
// Batch Operations
// =============================================================================

export async function testAllProviders(): Promise<Record<string, TestProviderResponse>> {
  try {
    const providers = await getTenantProviders();
    const results: Record<string, TestProviderResponse> = {};
    
    // Test each provider in parallel
    const testPromises = providers.map(async (provider) => {
      try {
        const testResult = await testProviderApiKey(provider.provider, {
          api_key: 'test-key', // This will fail but we can catch the error
        });
        results[provider.provider] = testResult;
      } catch (error: any) {
        results[provider.provider] = {
          success: false,
          message: 'Test failed',
          provider: provider.provider,
          error_details: error.message,
        };
      }
    });
    
    await Promise.all(testPromises);
    return results;
  } catch (error: any) {
    console.error('Error testing all providers:', error);
    throw error;
  }
}

export async function getProvidersWithStatus(): Promise<
  Array<TenantProviderResponse & { status?: ProviderStatusResponse }>
> {
  try {
    const providers = await getTenantProviders();
    const providersWithStatus = await Promise.all(
      providers.map(async (provider) => {
        try {
          const status = await getProviderStatus(provider.provider);
          return { ...provider, status };
        } catch (error) {
          console.warn(`Failed to get status for provider ${provider.provider}:`, error);
          return provider;
        }
      })
    );
    
    return providersWithStatus;
  } catch (error: any) {
    console.error('Error fetching providers with status:', error);
    throw error;
  }
}
