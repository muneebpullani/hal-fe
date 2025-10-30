import { useRefreshTenantToken } from '../../hooks/api/useTenants';
import { useQueryClient } from '@tanstack/react-query';
import { tenantKeys } from '../../hooks/api/useTenants';

/**
 * Utility function to get refresh token from various storage locations
 */
export function getRefreshToken(): string | null {
  // Try cookies first (this is where the backend stores refresh tokens)
  const cookieToken = document.cookie
    .split('; ')
    .find(row => row.startsWith('refresh_token='))
    ?.split('=')[1];
  
  if (cookieToken) {
    return cookieToken;
  }

  // Fallback to localStorage (for backward compatibility)
  const localStorageToken = localStorage.getItem('refresh_token');
  if (localStorageToken) {
    return localStorageToken;
  }

  return null;
}

/**
 * Hook to handle token refresh after tenant creation
 * This ensures the user gets a tenant-scoped token for API access
 */
export function useTenantTokenRefresh() {
  const refreshTokenMutation = useRefreshTenantToken();
  const queryClient = useQueryClient();

  const refreshTokenAfterTenantCreation = async (): Promise<boolean> => {
    try {
      console.log('🔄 Refreshing token to include tenant context...');
      
      const refreshToken = getRefreshToken();
      
      if (!refreshToken) {
        console.warn('⚠️ No refresh token found, skipping token refresh');
        return false;
      }

      const newTokens = await refreshTokenMutation.mutateAsync(refreshToken);
      console.log('✅ Token refreshed successfully with tenant context');
      
      // Update stored access token
      localStorage.setItem('auth_token', newTokens.access_token);
      
      // Invalidate user state to refetch with new tenant context
      queryClient.invalidateQueries({ queryKey: tenantKeys.userState() });
      
      return true;
    } catch (refreshError) {
      console.error('❌ Failed to refresh token:', refreshError);
      return false;
    }
  };

  return {
    refreshTokenAfterTenantCreation,
    isRefreshing: refreshTokenMutation.isPending,
    refreshError: refreshTokenMutation.error,
  };
}

/**
 * Utility function for components that don't use hooks
 * This can be used in class components or other non-hook contexts
 */
export async function refreshTokenAfterTenantCreation(
  refreshTokenMutation: any,
  queryClient: any
): Promise<boolean> {
  try {
    console.log('🔄 Refreshing token to include tenant context...');
    
    const refreshToken = getRefreshToken();
    
    if (!refreshToken) {
      console.warn('⚠️ No refresh token found, skipping token refresh');
      return false;
    }

    const newTokens = await refreshTokenMutation.mutateAsync(refreshToken);
    console.log('✅ Token refreshed successfully with tenant context');
    
    // Update stored access token
    localStorage.setItem('auth_token', newTokens.access_token);
    
    // Invalidate user state to refetch with new tenant context
    queryClient.invalidateQueries({ queryKey: tenantKeys.userState() });
    
    return true;
  } catch (refreshError) {
    console.error('❌ Failed to refresh token:', refreshError);
    return false;
  }
}
