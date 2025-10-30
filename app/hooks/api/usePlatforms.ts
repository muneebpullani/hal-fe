/**
 * Platform Management React Query Hooks
 * 
 * This module provides React Query hooks for platform management operations
 * including data fetching, mutations, and caching.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { apiClient } from '../../lib/api/client';
import { platformsApi } from '../../lib/api/platforms';
import { PLATFORM_ENDPOINTS } from '../../lib/api/endpoints/platforms';
import type {
  PlatformInfo,
  PlatformListResponse,
  PlatformConnectionRequest,
  PlatformSettingsUpdate,
  PlatformStatusResponse
} from '../../types/platforms';

// Query keys for React Query
export const platformQueryKeys = {
  all: ['platforms'] as const,
  lists: () => [...platformQueryKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...platformQueryKeys.lists(), filters] as const,
  details: () => [...platformQueryKeys.all, 'detail'] as const,
  detail: (id: string) => [...platformQueryKeys.details(), id] as const,
  status: (id: string) => [...platformQueryKeys.all, 'status', id] as const,
} as const;

/**
 * Hook to fetch all platforms for the current tenant
 */
export function usePlatforms() {
  return useQuery({
    queryKey: platformQueryKeys.lists(),
    queryFn: async () => {
      try {
        const result = await platformsApi.getPlatforms();
        return result;
      } catch (error) {
        console.error('❌ usePlatforms: API error:', error);
        throw error;
      }
    },
    staleTime: 0, // Always consider data stale
    refetchOnWindowFocus: true, // Refetch when window gains focus
    refetchOnMount: true, // Always refetch on mount
  });
}

/**
 * Hook to fetch a specific platform
 */
export function usePlatform(platformId: string) {
  return useQuery({
    queryKey: platformQueryKeys.detail(platformId),
    queryFn: async () => {
      return await apiClient.get<PlatformInfo>(PLATFORM_ENDPOINTS.DETAIL(platformId));
    },
    enabled: !!platformId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Hook to fetch platform status
 */
export function usePlatformStatus(platformId: string) {
  return useQuery({
    queryKey: platformQueryKeys.status(platformId),
    queryFn: async () => {
      return await apiClient.get<PlatformStatusResponse>(PLATFORM_ENDPOINTS.STATS(platformId));
    },
    enabled: !!platformId,
    staleTime: 30 * 1000, // 30 seconds (status changes frequently)
    gcTime: 2 * 60 * 1000, // 2 minutes
    refetchInterval: 60 * 1000, // Refetch every minute
  });
}

/**
 * Hook to connect a platform
 */
export function useConnectPlatform() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ platformId, request }: { platformId: string; request: PlatformConnectionRequest }) =>
      apiClient.post<PlatformConnectionResponse>(PLATFORM_ENDPOINTS.CONNECT(platformId), request),
    onSuccess: (data, variables) => {
      // Invalidate and refetch platforms list
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.lists() });
      
      // Invalidate specific platform
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.detail(variables.platformId) });
      
      // Invalidate platform status
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.status(variables.platformId) });
      
      toast.success(`Platform ${variables.platformId} connected successfully!`);
      
      // Show next steps if available
      if (data.next_steps && data.next_steps.length > 0) {
        toast.info(`Next steps: ${data.next_steps[0]}`, {
          description: data.next_steps.slice(1).join(', '),
          duration: 8000,
        });
      }
    },
    onError: (error: any, variables) => {
      const message = error?.response?.data?.detail || `Failed to connect platform ${variables.platformId}`;
      toast.error('Connection Failed', {
        description: message,
      });
    },
  });
}

/**
 * Hook to disconnect a platform
 */
export function useDisconnectPlatform() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (platformId: string) => platformsApi.disconnectPlatform(platformId),
    onSuccess: (data, platformId) => {
      // Invalidate and refetch platforms list
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.lists() });
      
      // Invalidate specific platform
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.detail(platformId) });
      
      // Invalidate platform status
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.status(platformId) });
      
      toast.success(`Platform ${platformId} disconnected successfully!`);
    },
    onError: (error: any, platformId) => {
      const message = error?.response?.data?.detail || `Failed to disconnect platform ${platformId}`;
      toast.error('Disconnection Failed', {
        description: message,
      });
    },
  });
}

/**
 * Hook to update platform settings
 */
export function useUpdatePlatformSettings() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ platformId, request }: { platformId: string; request: PlatformSettingsUpdate }) =>
      platformsApi.updatePlatformSettings(platformId, request),
    onSuccess: (data, variables) => {
      // Invalidate and refetch platforms list
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.lists() });
      
      // Invalidate specific platform
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.detail(variables.platformId) });
      
      // Invalidate platform status
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.status(variables.platformId) });
      
      toast.success(`Platform ${variables.platformId} settings updated successfully!`);
    },
    onError: (error: any, variables) => {
      const message = error?.response?.data?.detail || `Failed to update platform ${variables.platformId} settings`;
      toast.error('Update Failed', {
        description: message,
      });
    },
  });
}

/**
 * Hook to assign an agent to a platform
 */
export function useAssignAgentToPlatform() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ platformId, agentId }: { platformId: string; agentId: string }) =>
      apiClient.put<PlatformInfo>(PLATFORM_ENDPOINTS.SETTINGS(platformId), { agent_id: agentId }),
    onMutate: async ({ platformId, agentId }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: platformQueryKeys.lists() });

      // Snapshot the previous value
      const previousPlatforms = queryClient.getQueryData<PlatformListResponse>(platformQueryKeys.lists());

      // Optimistically update to the new value
      if (previousPlatforms) {
        queryClient.setQueryData<PlatformListResponse>(platformQueryKeys.lists(), {
          ...previousPlatforms,
          platforms: previousPlatforms.platforms.map(platform =>
            platform.id === platformId
              ? { ...platform, agent_id: agentId }
              : platform
          ),
        });
      }

      // Return a context object with the snapshotted value
      return { previousPlatforms };
    },
    onError: (error: any, variables, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousPlatforms) {
        queryClient.setQueryData(platformQueryKeys.lists(), context.previousPlatforms);
      }
      
      const message = error?.response?.data?.detail || `Failed to assign agent to platform ${variables.platformId}`;
      toast.error('Assignment Failed', {
        description: message,
      });
    },
    onSuccess: (data, variables) => {
      toast.success(`Agent assigned to platform ${variables.platformId} successfully!`);
    },
    onSettled: (data, error, variables) => {
      // Always refetch after error or success to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.detail(variables.platformId) });
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.status(variables.platformId) });
    },
  });
}

/**
 * Hook to unassign an agent from a platform
 */
export function useUnassignAgentFromPlatform() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (platformId: string) =>
      apiClient.put<PlatformInfo>(PLATFORM_ENDPOINTS.SETTINGS(platformId), { agent_id: undefined }),
    onMutate: async (platformId) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: platformQueryKeys.lists() });

      // Snapshot the previous value
      const previousPlatforms = queryClient.getQueryData<PlatformListResponse>(platformQueryKeys.lists());

      // Optimistically update to the new value
      if (previousPlatforms) {
        queryClient.setQueryData<PlatformListResponse>(platformQueryKeys.lists(), {
          ...previousPlatforms,
          platforms: previousPlatforms.platforms.map(platform =>
            platform.id === platformId
              ? { ...platform, agent_id: undefined }
              : platform
          ),
        });
      }

      // Return a context object with the snapshotted value
      return { previousPlatforms };
    },
    onError: (error: any, platformId, context) => {
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousPlatforms) {
        queryClient.setQueryData(platformQueryKeys.lists(), context.previousPlatforms);
      }
      
      const message = error?.response?.data?.detail || `Failed to unassign agent from platform ${platformId}`;
      toast.error('Unassignment Failed', {
        description: message,
      });
    },
    onSuccess: (data, platformId) => {
      toast.success(`Agent unassigned from platform ${platformId} successfully!`);
    },
    onSettled: (data, error, platformId) => {
      // Always refetch after error or success to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.detail(platformId) });
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.status(platformId) });
    },
  });
}

/**
 * Hook to enable/disable a platform
 */
export function useTogglePlatform() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ platformId, enabled }: { platformId: string; enabled: boolean }) =>
      platformsApi.updatePlatformSettings(platformId, { enabled }),
    onMutate: async ({ platformId, enabled }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: platformQueryKeys.lists() });

      // Snapshot the previous value
      const previousPlatforms = queryClient.getQueryData<PlatformListResponse>(platformQueryKeys.lists());

      // Since the API returns empty platforms array, we need to work with the component's default platforms
      // The optimistic update will be handled by the component's state management

      // Return a context object with the snapshotted value
      return { previousPlatforms };
    },
    onError: (error: any, variables, context) => {
      console.error('❌ Toggle platform error:', error);
      
      // If the mutation fails, use the context returned from onMutate to roll back
      if (context?.previousPlatforms) {
        queryClient.setQueryData(platformQueryKeys.lists(), context.previousPlatforms);
      }
      
      const action = variables.enabled ? 'enable' : 'disable';
      const message = error?.response?.data?.detail || `Failed to ${action} platform ${variables.platformId}`;
      toast.error(`${action.charAt(0).toUpperCase() + action.slice(1)} Failed`, {
        description: message,
      });
    },
    onSuccess: (data, variables) => {
      const action = variables.enabled ? 'enabled' : 'disabled';
      toast.success(`Platform ${action} successfully!`);
    },
    onSettled: (data, error, variables) => {
      // Always refetch after error or success to ensure we have the latest data
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.lists() });
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.detail(variables.platformId) });
      queryClient.invalidateQueries({ queryKey: platformQueryKeys.status(variables.platformId) });
    },
  });
}
