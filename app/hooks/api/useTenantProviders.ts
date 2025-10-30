/**
 * Tenant Provider React Query Hooks
 * 
 * Custom React Query hooks for tenant model provider management:
 * - Query hooks for fetching data
 * - Mutation hooks for CRUD operations
 * - Testing and validation hooks
 * - Status monitoring hooks
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import {
  createTenantProvider,
  getTenantProviders,
  getTenantProvider,
  updateTenantProvider,
  deleteTenantProvider,
  testProviderApiKey,
  getProviderStatus,
  getProviderEnabledModels,
  updateProviderEnabledModels,
  getModelProviders,
  getAvailableModels,
  validateProviderConfiguration,
  refreshProviderStatus,
  testAllProviders,
  getProvidersWithStatus,
} from '../../lib/api/services/tenant-providers';
import type {
  CreateTenantProviderRequest,
  UpdateTenantProviderRequest,
  TestProviderRequest,
  UpdateModelsRequest,
  TenantProviderResponse,
  TestProviderResponse,
  ProviderStatusResponse,
  ModelProviderResponse,
  ModelInfoResponse,
  ProviderWithStatus,
} from '../../types/tenant-providers';

// =============================================================================
// Query Keys
// =============================================================================

export const tenantProviderKeys = {
  all: ['tenant-providers'] as const,
  lists: () => [...tenantProviderKeys.all, 'list'] as const,
  list: (filters?: Record<string, any>) => [...tenantProviderKeys.lists(), { filters }] as const,
  details: () => [...tenantProviderKeys.all, 'detail'] as const,
  detail: (provider: string) => [...tenantProviderKeys.details(), provider] as const,
  status: (provider: string) => [...tenantProviderKeys.all, 'status', provider] as const,
  models: (provider: string) => [...tenantProviderKeys.all, 'models', provider] as const,
  test: (provider: string) => [...tenantProviderKeys.all, 'test', provider] as const,
  modelProviders: () => [...tenantProviderKeys.all, 'model-providers'] as const,
  availableModels: (provider?: string) => [...tenantProviderKeys.all, 'available-models', provider] as const,
  withStatus: () => [...tenantProviderKeys.all, 'with-status'] as const,
} as const;

// =============================================================================
// Query Hooks
// =============================================================================

/**
 * Hook to fetch all tenant providers
 */
export function useTenantProviders() {
  return useQuery({
    queryKey: tenantProviderKeys.list(),
    queryFn: getTenantProviders,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Hook to fetch a specific tenant provider
 */
export function useTenantProvider(provider: string) {
  return useQuery({
    queryKey: tenantProviderKeys.detail(provider),
    queryFn: () => getTenantProvider(provider),
    enabled: !!provider,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

/**
 * Hook to fetch provider status
 */
export function useProviderStatus(provider: string) {
  return useQuery({
    queryKey: tenantProviderKeys.status(provider),
    queryFn: () => getProviderStatus(provider),
    enabled: !!provider,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 60 * 1000, // Refetch every minute
  });
}

/**
 * Hook to fetch provider enabled models
 */
export function useProviderEnabledModels(provider: string) {
  return useQuery({
    queryKey: tenantProviderKeys.models(provider),
    queryFn: () => getProviderEnabledModels(provider),
    enabled: !!provider,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
  });
}

/**
 * Hook to fetch model providers
 */
export function useModelProviders() {
  return useQuery({
    queryKey: tenantProviderKeys.modelProviders(),
    queryFn: getModelProviders,
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
  });
}

/**
 * Hook to fetch available models
 */
export function useAvailableModels(provider?: string) {
  return useQuery({
    queryKey: tenantProviderKeys.availableModels(provider),
    queryFn: () => getAvailableModels(provider),
    staleTime: 10 * 60 * 1000,
    gcTime: 30 * 60 * 1000,
  });
}

/**
 * Hook to fetch providers with their status
 */
export function useProvidersWithStatus() {
  return useQuery({
    queryKey: tenantProviderKeys.withStatus(),
    queryFn: getProvidersWithStatus,
    staleTime: 30 * 1000, // 30 seconds
    gcTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 60 * 1000, // Refetch every minute
  });
}

// =============================================================================
// Mutation Hooks
// =============================================================================

/**
 * Hook to create a new tenant provider
 */
export function useCreateTenantProvider() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createTenantProvider,
    onSuccess: (data) => {
      // Invalidate and refetch provider lists
      queryClient.invalidateQueries({ queryKey: tenantProviderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: tenantProviderKeys.withStatus() });
      
      // Add the new provider to the cache
      queryClient.setQueryData(
        tenantProviderKeys.detail(data.provider),
        data
      );
      
      toast.success(`Provider ${data.provider} created successfully`);
    },
    onError: (error: any) => {
      console.error('Error creating tenant provider:', error);
      toast.error(error.message || 'Failed to create provider');
    },
  });
}

/**
 * Hook to update a tenant provider
 */
export function useUpdateTenantProvider() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ provider, data }: { provider: string; data: UpdateTenantProviderRequest }) =>
      updateTenantProvider(provider, data),
    onSuccess: (data: TenantProviderResponse, variables: { provider: string; data: UpdateTenantProviderRequest }) => {
      // Update the specific provider in cache
      queryClient.setQueryData(
        tenantProviderKeys.detail(variables.provider),
        data
      );
      
      // Invalidate lists to ensure consistency
      queryClient.invalidateQueries({ queryKey: tenantProviderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: tenantProviderKeys.withStatus() });
      queryClient.invalidateQueries({ queryKey: tenantProviderKeys.status(variables.provider) });
      
      toast.success(`Provider ${variables.provider} updated successfully`);
    },
    onError: (error: any) => {
      console.error('Error updating tenant provider:', error);
      toast.error(error.message || 'Failed to update provider');
    },
  });
}

/**
 * Hook to delete a tenant provider
 */
export function useDeleteTenantProvider() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteTenantProvider,
    onSuccess: (_, provider) => {
      // Remove from cache
      queryClient.removeQueries({ queryKey: tenantProviderKeys.detail(provider) });
      queryClient.removeQueries({ queryKey: tenantProviderKeys.status(provider) });
      queryClient.removeQueries({ queryKey: tenantProviderKeys.models(provider) });
      
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: tenantProviderKeys.lists() });
      queryClient.invalidateQueries({ queryKey: tenantProviderKeys.withStatus() });
      
      toast.success(`Provider ${provider} deleted successfully`);
    },
    onError: (error: any) => {
      console.error('Error deleting tenant provider:', error);
      toast.error(error.message || 'Failed to delete provider');
    },
  });
}

/**
 * Hook to test provider API key
 */
export function useTestProviderApiKey() {
  return useMutation({
    mutationFn: ({ provider, testRequest }: { provider: string; testRequest: TestProviderRequest }) =>
      testProviderApiKey(provider, testRequest),
    onSuccess: (data) => {
      if (data.success) {
        toast.success(`API key test successful for ${data.provider}`);
      } else {
        toast.error(`API key test failed: ${data.message}`);
      }
    },
    onError: (error: any) => {
      console.error('Error testing provider API key:', error);
      toast.error(error.message || 'Failed to test API key');
    },
  });
}

/**
 * Hook to update provider enabled models
 */
export function useUpdateProviderModels() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ provider, modelsRequest }: { provider: string; modelsRequest: UpdateModelsRequest }) =>
      updateProviderEnabledModels(provider, modelsRequest),
    onSuccess: (data: TenantProviderResponse, variables: { provider: string; modelsRequest: UpdateModelsRequest }) => {
      // Update the provider in cache
      queryClient.setQueryData(
        tenantProviderKeys.detail(variables.provider),
        data
      );
      
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: tenantProviderKeys.models(variables.provider) });
      queryClient.invalidateQueries({ queryKey: tenantProviderKeys.lists() });
      
      toast.success(`Models updated for provider ${variables.provider}`);
    },
    onError: (error: any) => {
      console.error('Error updating provider models:', error);
      toast.error(error.message || 'Failed to update models');
    },
  });
}

/**
 * Hook to refresh provider status
 */
export function useRefreshProviderStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: refreshProviderStatus,
    onSuccess: (data: ProviderStatusResponse, provider: string) => {
      // Update status in cache
      queryClient.setQueryData(
        tenantProviderKeys.status(provider),
        data
      );
      
      // Invalidate providers with status
      queryClient.invalidateQueries({ queryKey: tenantProviderKeys.withStatus() });
      
      toast.success(`Status refreshed for provider ${provider}`);
    },
    onError: (error: any) => {
      console.error('Error refreshing provider status:', error);
      toast.error(error.message || 'Failed to refresh status');
    },
  });
}

/**
 * Hook to test all providers
 */
export function useTestAllProviders() {
  return useMutation({
    mutationFn: testAllProviders,
    onSuccess: (results: Record<string, TestProviderResponse>) => {
      const successCount = Object.values(results).filter(r => r.success).length;
      const totalCount = Object.keys(results).length;
      
      if (successCount === totalCount) {
        toast.success(`All ${totalCount} providers tested successfully`);
      } else {
        toast.warning(`${successCount}/${totalCount} providers tested successfully`);
      }
    },
    onError: (error: any) => {
      console.error('Error testing all providers:', error);
      toast.error(error.message || 'Failed to test providers');
    },
  });
}

// =============================================================================
// Utility Hooks
// =============================================================================

/**
 * Hook to validate provider configuration
 */
export function useValidateProviderConfig() {
  return useMutation({
    mutationFn: ({ provider, config }: { provider: string; config: Partial<CreateTenantProviderRequest> }) =>
      validateProviderConfiguration(provider, config),
    onError: (error: any) => {
      console.error('Error validating provider configuration:', error);
    },
  });
}

/**
 * Hook to get provider health status
 */
export function useProviderHealth(provider: string) {
  const { data: status, isLoading, error } = useProviderStatus(provider);
  
  return {
    isHealthy: status?.status === 'active',
    isDegraded: status?.status === 'degraded',
    isDown: status?.status === 'down',
    isLoading,
    error,
    status,
  };
}

/**
 * Hook to get provider usage stats (placeholder for future implementation)
 */
export function useProviderUsageStats(provider: string) {
  // This would be implemented when usage tracking is added
  return {
    data: null,
    isLoading: false,
    error: null,
  };
}

// =============================================================================
// Combined Hooks
// =============================================================================

/**
 * Hook that combines provider data with status
 */
export function useProviderWithStatus(provider: string) {
  const providerQuery = useTenantProvider(provider);
  const statusQuery = useProviderStatus(provider);
  
  return {
    provider: providerQuery.data,
    status: statusQuery.data,
    isLoading: providerQuery.isLoading || statusQuery.isLoading,
    error: providerQuery.error || statusQuery.error,
    refetch: () => {
      providerQuery.refetch();
      statusQuery.refetch();
    },
  };
}

/**
 * Hook for provider management dashboard
 */
export function useProviderDashboard() {
  const providersQuery = useProvidersWithStatus();
  const modelProvidersQuery = useModelProviders();
  
  return {
    providers: providersQuery.data || [],
    modelProviders: modelProvidersQuery.data || [],
    isLoading: providersQuery.isLoading || modelProvidersQuery.isLoading,
    error: providersQuery.error || modelProvidersQuery.error,
    refetch: () => {
      providersQuery.refetch();
      modelProvidersQuery.refetch();
    },
  };
}
