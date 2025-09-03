import { useQuery, useMutation, useQueryClient, type UseQueryOptions, type UseMutationOptions } from '@tanstack/react-query';
import { apiClient } from '../../lib/api/client';
import type { ApiResponse, PaginatedResponse } from '../../types/api';

// Generic query hook factory
export function createQueryHook<TData, TParams = void>(
  queryKey: string | ((params: TParams) => readonly unknown[]),
  queryFn: (params: TParams) => Promise<ApiResponse<TData>>,
  options?: {
    enabled?: (params: TParams) => boolean;
    staleTime?: number;
    gcTime?: number;
  }
) {
  return (
    params: TParams,
    hookOptions?: Omit<UseQueryOptions<ApiResponse<TData>>, 'queryKey' | 'queryFn' | 'enabled'>
  ) => {
    const key = typeof queryKey === 'function' ? queryKey(params) : [queryKey, params];
    
    return useQuery<ApiResponse<TData>>({
      queryKey: key,
      queryFn: () => queryFn(params),
      enabled: options?.enabled ? options.enabled(params) : true,
      staleTime: options?.staleTime,
      gcTime: options?.gcTime,
      ...hookOptions,
    });
  };
}

// Generic mutation hook factory
export function createMutationHook<TData, TVariables>(
  mutationFn: (variables: TVariables) => Promise<ApiResponse<TData>>,
  options?: {
    invalidateQueries?: readonly unknown[] | ((variables: TVariables) => readonly unknown[]);
    onSuccess?: (data: ApiResponse<TData>, variables: TVariables) => void;
    onError?: (error: Error, variables: TVariables) => void;
  }
) {
  return (hookOptions?: Omit<UseMutationOptions<ApiResponse<TData>, Error, TVariables>, 'mutationFn'>) => {
    const queryClient = useQueryClient();

    return useMutation<ApiResponse<TData>, Error, TVariables>({
      mutationFn,
      onSuccess: (data, variables) => {
        // Invalidate queries
        if (options?.invalidateQueries) {
          const queries = typeof options.invalidateQueries === 'function' 
            ? options.invalidateQueries(variables)
            : options.invalidateQueries;
          
          if (Array.isArray(queries)) {
            queries.forEach((queryKey) => {
              queryClient.invalidateQueries({ queryKey: queryKey as readonly unknown[] });
            });
          }
        }
        
        // Call custom onSuccess
        options?.onSuccess?.(data, variables);
      },
      onError: (error, variables) => {
        options?.onError?.(error, variables);
      },
      ...hookOptions,
    });
  };
}

// Type-safe API client wrapper
export const api = {
  get: <TData>(url: string, config?: any) => 
    apiClient.get<TData>(url, config),
  
  post: <TData>(url: string, data?: any, config?: any) => 
    apiClient.post<TData>(url, data, config),
  
  put: <TData>(url: string, data?: any, config?: any) => 
    apiClient.put<TData>(url, data, config),
  
  delete: <TData>(url: string, config?: any) => 
    apiClient.delete<TData>(url, config),
  
  patch: <TData>(url: string, data?: any, config?: any) => 
    apiClient.patch<TData>(url, data, config),
};

// Utility types for better TypeScript support
export type QueryHookResult<TData> = ReturnType<typeof useQuery<ApiResponse<TData>>>;
export type MutationHookResult<TData, TVariables> = ReturnType<typeof useMutation<ApiResponse<TData>, Error, TVariables>>;

// Common query options
export const commonQueryOptions = {
  staleTime: 5 * 60 * 1000, // 5 minutes
  gcTime: 10 * 60 * 1000, // 10 minutes
  refetchOnWindowFocus: false,
  refetchOnReconnect: true,
} as const;

// Common mutation options
export const commonMutationOptions = {
  retry: false,
} as const;

// Base query hook with tenant support
export function useApiQuery<T>(
  queryKey: string[],
  endpoint: string,
  options?: Omit<UseQueryOptions<ApiResponse<T>>, 'queryKey' | 'queryFn'>
) {
  return useQuery({
    queryKey,
    queryFn: async () => {
      const response = await apiClient.get<T>(endpoint);
      return response;
    },
    ...options,
  });
}

// Base mutation hook
export function useApiMutation<T, V>(
  endpoint: string,
  options?: Omit<UseMutationOptions<ApiResponse<T>, Error, V>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (variables: V) => {
      const response = await apiClient.post<T>(endpoint, variables);
      return response;
    },
    ...options,
  });
}

// Base PUT mutation hook
export function useApiPutMutation<T, V>(
  endpoint: string,
  options?: Omit<UseMutationOptions<ApiResponse<T>, Error, V>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (variables: V) => {
      const response = await apiClient.put<T>(endpoint, variables);
      return response;
    },
    ...options,
  });
}

// Base PATCH mutation hook
export function useApiPatchMutation<T, V>(
  endpoint: string,
  options?: Omit<UseMutationOptions<ApiResponse<T>, Error, V>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (variables: V) => {
      const response = await apiClient.patch<T>(endpoint, variables);
      return response;
    },
    ...options,
  });
}

// Base DELETE mutation hook
export function useApiDeleteMutation<T>(
  endpoint: string,
  options?: Omit<UseMutationOptions<ApiResponse<T>, Error, void>, 'mutationFn'>
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const response = await apiClient.delete<T>(endpoint);
      return response;
    },
    ...options,
  });
}

// Utility hook for invalidating queries
export function useInvalidateQueries() {
  const queryClient = useQueryClient();

  return {
    invalidateQueries: (queryKey: string[]) => {
      queryClient.invalidateQueries({ queryKey });
    },
    removeQueries: (queryKey: string[]) => {
      queryClient.removeQueries({ queryKey });
    },
  };
} 