/**
 * Platform API Service
 * 
 * This module provides API functions for platform management operations
 * including listing, connecting, disconnecting, and updating platform settings.
 */

import { apiClient } from './client';
import type {
  PlatformInfo,
  PlatformListResponse,
  PlatformConnectionRequest,
  PlatformSettingsUpdate,
  PlatformStatusResponse,
  PlatformConnectionResponse,
  PlatformDisconnectionResponse
} from '../../types/platforms';

/**
 * Get all platforms for the current tenant
 */
export async function getPlatforms(): Promise<PlatformListResponse> {
  const response = await apiClient.get<PlatformListResponse>('/platforms/');
  // The apiClient.get already returns response.data, so we don't need .data again
  return response || { platforms: [], total: 0, enabled_count: 0, connected_count: 0 };
}

/**
 * Get specific platform information
 */
export async function getPlatform(platformId: string): Promise<PlatformInfo> {
  const response = await apiClient.get<PlatformInfo>(`/platforms/${platformId}`);
  return response;
}

/**
 * Connect a platform to the tenant
 */
export async function connectPlatform(
  platformId: string,
  request: PlatformConnectionRequest
): Promise<PlatformConnectionResponse> {
  const response = await apiClient.post<PlatformConnectionResponse>(
    `/platforms/${platformId}/connect`,
    request
  );
  return response;
}

/**
 * Disconnect a platform from the tenant
 */
export async function disconnectPlatform(
  platformId: string
): Promise<PlatformDisconnectionResponse> {
  const response = await apiClient.delete<PlatformDisconnectionResponse>(
    `/platforms/${platformId}/disconnect`
  );
  return response;
}

/**
 * Update platform settings
 */
export async function updatePlatformSettings(
  platformId: string,
  request: PlatformSettingsUpdate
): Promise<{ success: boolean; message: string; platform_id: string }> {
  console.log('🔧 updatePlatformSettings called:', { platformId, request });
  
  const response = await apiClient.put<{ success: boolean; message: string; platform_id: string }>(
    `/platforms/${platformId}/settings`,
    request
  );
  
  console.log('🔧 updatePlatformSettings response:', response);
  return response;
}

/**
 * Get platform connection status
 */
export async function getPlatformStatus(platformId: string): Promise<PlatformStatusResponse> {
  const response = await apiClient.get<PlatformStatusResponse>(`/platforms/${platformId}/status`);
  return response;
}

/**
 * Platform API service object with all methods
 */
export const platformsApi = {
  getPlatforms,
  getPlatform,
  connectPlatform,
  disconnectPlatform,
  updatePlatformSettings,
  getPlatformStatus
};
