/**
 * Webchat Management React Query Hooks
 * 
 * This module provides React Query hooks for webchat-specific operations
 * including data fetching, mutations, and caching.
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { webchatApi } from '../../lib/api/webchat';
import type {
  WebchatConfig,
  WebchatEnableRequest,
  WebchatStatusResponse,
  WebchatConfigResponse
} from '../../lib/api/webchat';

// Query keys for React Query
export const webchatQueryKeys = {
  all: ['webchat'] as const,
  status: () => [...webchatQueryKeys.all, 'status'] as const,
  config: () => [...webchatQueryKeys.all, 'config'] as const,
} as const;

/**
 * Hook to fetch webchat status and configuration
 */
export function useWebchatStatus() {
  return useQuery({
    queryKey: webchatQueryKeys.status(),
    queryFn: async () => {
      try {
        const result = await webchatApi.getWebchatStatus();
        return result;
      } catch (error) {
        console.error('❌ useWebchatStatus: API error:', error);
        throw error;
      }
    },
    staleTime: 0, // Always consider data stale
    refetchOnWindowFocus: true, // Refetch when window gains focus
    refetchOnMount: true, // Always refetch on mount
  });
}

/**
 * Hook to enable/disable webchat
 */
export function useEnableWebchat() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (request: WebchatEnableRequest) => {
      try {
        const result = await webchatApi.enableWebchat(request);
        return result;
      } catch (error) {
        console.error('❌ useEnableWebchat: API error:', error);
        throw error;
      }
    },
    onSuccess: (data, variables) => {
      // Invalidate webchat status query
      queryClient.invalidateQueries({ queryKey: webchatQueryKeys.status() });
      
      // Show success toast
      toast.success(data.message);
    },
    onError: (error: any) => {
      console.error('❌ useEnableWebchat: Error:', error);
      
      // Show error toast
      toast.error(`Failed to ${error?.response?.data?.detail || 'update webchat'}`);
    },
  });
}

/**
 * Hook to update webchat configuration
 */
export function useUpdateWebchatConfig() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (config: WebchatConfig) => {
      try {
        const result = await webchatApi.updateWebchatConfig(config);
        return result;
      } catch (error) {
        console.error('❌ useUpdateWebchatConfig: API error:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      // Invalidate webchat status query
      queryClient.invalidateQueries({ queryKey: webchatQueryKeys.status() });
      
      // Show success toast
      toast.success(data.message);
    },
    onError: (error: any) => {
      console.error('❌ useUpdateWebchatConfig: Error:', error);
      
      // Show error toast
      toast.error(`Failed to update webchat configuration: ${error?.response?.data?.detail || 'Unknown error'}`);
    },
  });
}

/**
 * Hook to assign agent to webchat
 */
export function useAssignWebchatAgent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (agentId: string) => {
      try {
        const result = await webchatApi.assignWebchatAgent(agentId);
        return result;
      } catch (error) {
        console.error('❌ useAssignWebchatAgent: API error:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      // Invalidate webchat status query
      queryClient.invalidateQueries({ queryKey: webchatQueryKeys.status() });
      
      // Show success toast
      toast.success(data.message);
    },
    onError: (error: any) => {
      console.error('❌ useAssignWebchatAgent: Error:', error);
      
      // Show error toast
      toast.error(`Failed to assign agent: ${error?.response?.data?.detail || 'Unknown error'}`);
    },
  });
}

/**
 * Hook to unassign agent from webchat
 */
export function useUnassignWebchatAgent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async () => {
      try {
        const result = await webchatApi.unassignWebchatAgent();
        return result;
      } catch (error) {
        console.error('❌ useUnassignWebchatAgent: API error:', error);
        throw error;
      }
    },
    onSuccess: (data) => {
      // Invalidate webchat status query
      queryClient.invalidateQueries({ queryKey: webchatQueryKeys.status() });
      
      // Show success toast
      toast.success(data.message);
    },
    onError: (error: any) => {
      console.error('❌ useUnassignWebchatAgent: Error:', error);
      
      // Show error toast
      toast.error(`Failed to unassign agent: ${error?.response?.data?.detail || 'Unknown error'}`);
    },
  });
}
