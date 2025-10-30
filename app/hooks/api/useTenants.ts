import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api/client';
import { TENANT_ENDPOINTS } from '../../lib/api/endpoints/tenants';
import { AUTH_ENDPOINTS } from '../../lib/api/endpoints/auth';
import type { 
  Tenant, 
  CreateTenantRequest, 
  CreateTenantResponse, 
  SlugAvailabilityResponse,
  UserState 
} from '../../types/tenant';

// Query keys for consistent caching
export const tenantKeys = {
  all: ['tenants'] as const,
  lists: () => [...tenantKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...tenantKeys.lists(), { filters }] as const,
  details: () => [...tenantKeys.all, 'detail'] as const,
  detail: (id: string) => [...tenantKeys.details(), id] as const,
  slugCheck: (slug: string) => [...tenantKeys.all, 'slug-check', slug] as const,
  userState: () => ['user-state'] as const,
};

// Get user state for routing decisions
export function useUserState(enabled: boolean = true) {
  return useQuery({
    queryKey: tenantKeys.userState(),
    queryFn: async (): Promise<UserState> => {
      try {
        if (import.meta.env.DEV) {
          console.log('🔍 useUserState: Making API call to', AUTH_ENDPOINTS.USER_STATE);
        }
        
        // Use axios directly for /me/state since it returns data directly, not wrapped in ApiResponse
        const axios = (await import('axios')).default;
        const token = localStorage.getItem('auth_token');
        const response = await axios.get(AUTH_ENDPOINTS.USER_STATE, {
          baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
          headers: {
            'Authorization': token ? `Bearer ${token}` : '',
            'Content-Type': 'application/json',
          },
        });
        
        if (import.meta.env.DEV) {
          console.log('🔍 useUserState: Direct axios response received:', response);
          console.log('🔍 useUserState: response.data:', response.data);
          console.log('🔍 useUserState: typeof response.data:', typeof response.data);
        }
        
        if (!response.data) {
          console.error('❌ useUserState: response.data is undefined or null');
          throw new Error('API response data is undefined');
        }
        
        // Check if the response has the expected UserState structure
        if (typeof response.data === 'object' && 'status' in response.data) {
          if (import.meta.env.DEV) {
            console.log('✅ useUserState: Valid UserState received');
          }
          return response.data as UserState;
        } else {
          console.error('❌ useUserState: Invalid UserState structure:', response.data);
          throw new Error('Invalid UserState structure received from API');
        }
      } catch (error: any) {
        console.error('❌ useUserState: Error in queryFn:', error);
        
        // Handle 401 Unauthorized - token is invalid/expired
        if (error.status === 401 || error.response?.status === 401) {
          console.warn('⚠️ 401 Unauthorized - token invalid/expired, clearing auth state');
          // Clear the invalid token
          localStorage.removeItem('auth_token');
          // Redirect to login
          window.location.href = '/login';
          throw error;
        }
        
        // Handle CORS and network errors - throw error instead of fallback
        if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
          if (import.meta.env.DEV) {
            console.warn('⚠️ Network error - check if backend is running and CORS is configured');
          }
          throw new Error('Unable to connect to server. Please check your connection and try again.');
        }
        
        // Handle 404 - endpoint not found
        if (error.status === 404 || error.response?.status === 404) {
          if (import.meta.env.DEV) {
            console.warn('⚠️ /me/state endpoint not found - check backend implementation');
          }
          throw new Error('User state endpoint not found. Please contact support.');
        }
        throw error;
      }
    },
    enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 404, 401, or network errors
      if (error.status === 404 || error.response?.status === 404) {
        return false;
      }
      if (error.status === 401 || error.response?.status === 401) {
        return false;
      }
      if (error.code === 'ERR_NETWORK' || error.message === 'Network Error') {
        return false;
      }
      // Retry up to 2 times for other errors
      return failureCount < 2;
    },
  });
}

// Get all tenants for the current user
// NOTE: This is now handled by useUserState() which includes available_tenants
// Keeping this for backward compatibility but it's not used in TenantProvider
export function useTenants(enabled: boolean = true) {
  return useQuery({
    queryKey: tenantKeys.lists(),
    queryFn: async (): Promise<Tenant[]> => {
      // This endpoint is no longer used - tenant data comes from /auth/me/state
      throw new Error('useTenants is deprecated - use useUserState() instead');
    },
    enabled: false, // Disabled since we don't use this endpoint
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Get a specific tenant
export function useTenant(tenantId: string) {
  return useQuery({
    queryKey: tenantKeys.detail(tenantId),
    queryFn: async (): Promise<Tenant> => {
      const response = await apiClient.get<Tenant>(TENANT_ENDPOINTS.GET(tenantId));
      return response.data;
    },
    enabled: !!tenantId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Check slug availability
export function useSlugAvailability(slug: string, enabled: boolean = true) {
  return useQuery({
    queryKey: tenantKeys.slugCheck(slug),
    queryFn: async (): Promise<SlugAvailabilityResponse> => {
      console.log('🔍 useSlugAvailability: Making API call to', TENANT_ENDPOINTS.CHECK_SLUG(slug));
      
      // Use axios directly for /check-slug since it returns data directly, not wrapped in ApiResponse
      const axios = (await import('axios')).default;
      const token = localStorage.getItem('auth_token');
      const response = await axios.get(TENANT_ENDPOINTS.CHECK_SLUG(slug), {
        baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
        headers: {
          'Authorization': token ? `Bearer ${token}` : '',
          'Content-Type': 'application/json',
        },
      });
      
      console.log('🔍 useSlugAvailability: Direct axios response received:', response);
      console.log('🔍 useSlugAvailability: response.data:', response.data);
      
      // The API response structure is: { status: 200, data: { available: true, ... } }
      if (response.data && response.data.data) {
        return response.data.data as SlugAvailabilityResponse;
      }
      
      // Fallback if response structure is different
      return response.data as SlugAvailabilityResponse;
    },
    enabled: enabled && slug.length >= 3,
    staleTime: 30 * 1000, // 30 seconds
    retry: 1,
  });
}

// Create a new tenant
export function useCreateTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateTenantRequest): Promise<CreateTenantResponse> => {
      console.log('🔍 useCreateTenant mutationFn - request data:', data);
      const response = await apiClient.post<CreateTenantResponse>(
        TENANT_ENDPOINTS.CREATE(),
        data
      );
      console.log('🔍 useCreateTenant mutationFn - response:', response);
      return response;
    },
    onSuccess: (data) => {
      console.log('🔍 useCreateTenant onSuccess - data:', data);
      
      // Invalidate user state to refetch tenant data
      queryClient.invalidateQueries({ queryKey: tenantKeys.userState() });
      
      // Add the new tenant to the cache using tenant_id
      if (data?.tenant_id) {
        queryClient.setQueryData(tenantKeys.detail(data.tenant_id), data);
      } else {
        console.warn('⚠️ No tenant_id in response:', data);
      }
    },
    onError: (error) => {
      console.error('Failed to create tenant:', error);
    },
  });
}

// Update tenant
export function useUpdateTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ 
      tenantId, 
      data 
    }: { 
      tenantId: string; 
      data: Partial<CreateTenantRequest> 
    }): Promise<Tenant> => {
      const response = await apiClient.put<Tenant>(
        TENANT_ENDPOINTS.UPDATE(tenantId),
        data
      );
      return response.data;
    },
    onSuccess: (data) => {
      // Update the tenant in cache
      queryClient.setQueryData(tenantKeys.detail(data.tenant_id), data);
      // Invalidate user state to refetch tenant data
      queryClient.invalidateQueries({ queryKey: tenantKeys.userState() });
    },
  });
}

// Delete tenant
export function useDeleteTenant() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tenantId: string): Promise<void> => {
      await apiClient.delete(TENANT_ENDPOINTS.DELETE(tenantId));
    },
    onSuccess: (_, tenantId) => {
      // Remove tenant from cache
      queryClient.removeQueries({ queryKey: tenantKeys.detail(tenantId) });
      // Invalidate user state to refetch tenant data
      queryClient.invalidateQueries({ queryKey: tenantKeys.userState() });
    },
  });
}

// Refresh tenant token after tenant creation
export function useRefreshTenantToken() {
  return useMutation({
    mutationFn: async (refreshToken: string): Promise<{ access_token: string; refresh_token: string }> => {
      const axios = (await import('axios')).default;
      const response = await axios.post(AUTH_ENDPOINTS.REFRESH_TENANT_TOKEN, {
        refresh_token: refreshToken
      }, {
        baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      return response.data;
    },
    onSuccess: (data) => {
      // Update the stored token with the new access token
      localStorage.setItem('auth_token', data.access_token);
      console.log('✅ Tenant token refreshed successfully');
    },
    onError: (error) => {
      console.error('❌ Failed to refresh tenant token:', error);
    },
  });
}
