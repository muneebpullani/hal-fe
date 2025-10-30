import { useEffect, useRef } from 'react';
import { getToken } from 'firebase/messaging';
import { messaging } from '~/lib/firebase';
import { apiClient } from '~/lib/api/client';
import { usePlatform } from '~/hooks/usePlatform';

// Optional Auth hook - may not be available on webchat routes
const useOptionalAuth = () => {
  try {
    const { useAuth } = require('~/contexts/AuthContext');
    return useAuth();
  } catch {
    return { isAuthenticated: false, isLoading: false };
  }
};

export const useFCMTokenRefresh = () => {
  const { isAuthenticated, isLoading: authLoading } = useOptionalAuth();
  const { platform, shouldRegisterFCM } = usePlatform();
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const lastTokenRef = useRef<string | null>(null);

  const updateTokenOnBackend = async (newToken: string): Promise<boolean> => {
    try {
      // Skip update if not on a platform route
      if (!platform || !shouldRegisterFCM) {
        return false;
      }

      console.log(`🔄 useFCMTokenRefresh: Updating token on backend for platform: ${platform}...`);
      
      const response = await apiClient.post('/auth/dashboard/update-fcm-token', {
        fcm_token: newToken,
        platform: platform,  // ✅ Dynamic platform based on current route
        device_info: {
          userAgent: navigator.userAgent,
          platform: 'web',
          timestamp: new Date().toISOString(),
          deviceId: localStorage.getItem('device_id')
        }
      });
      
      // Check if response indicates success (apiClient.post returns response.data)
      if (response && response.success !== false) {
        console.log(`✅ useFCMTokenRefresh: Token updated successfully for platform: ${platform}`);
        localStorage.setItem('fcm_token', newToken);
        localStorage.setItem('fcm_token_platform', platform);
        return true;
      } else {
        console.error('❌ useFCMTokenRefresh: Token update failed:', response?.message || 'Unknown error');
        return false;
      }
    } catch (error) {
      console.error('❌ useFCMTokenRefresh: Token update error:', error);
      return false;
    }
  };

  const handleTokenRefresh = async () => {
    try {
      // Only log when token actually changes to reduce noise
      // console.log('🔄 useFCMTokenRefresh: Checking for token refresh...');
      
        const currentToken = await getToken(messaging, {
          vapidKey: import.meta.env.VITE_FIREBASE_HAL_AI_VAPID_KEY || 'BD26dlPvE7w3Tr1TxnICUVVufiCavo7oAeelkiXmSaJeXAYpk2PPau4lQTPG8_XDcWRjRBLdfY1rHfZDq32a2IY'
        });
      
      const storedToken = localStorage.getItem('fcm_token');
      
      // Check if token has changed
      if (currentToken && currentToken !== storedToken) {
        console.log('🔄 useFCMTokenRefresh: Token changed, updating...');
        const updated = await updateTokenOnBackend(currentToken);
        
        if (updated) {
          lastTokenRef.current = currentToken;
          console.log('✅ useFCMTokenRefresh: Token refresh completed');
        } else {
          console.error('❌ useFCMTokenRefresh: Token refresh failed');
        }
      } else if (currentToken === storedToken) {
        // Token is the same, just update last known token
        lastTokenRef.current = currentToken;
      }
    } catch (error) {
      console.error('❌ useFCMTokenRefresh: Token refresh check failed:', error);
    }
  };

  useEffect(() => {
    // Only start token refresh monitoring after authentication is complete
    if (!authLoading && isAuthenticated) {
      console.log('🔄 useFCMTokenRefresh: Setting up token refresh monitoring...');
      
      // Initial token check
      handleTokenRefresh();
      
      // Set up periodic token refresh check (every 5 minutes instead of every minute)
      intervalRef.current = setInterval(handleTokenRefresh, 300000); // Check every 5 minutes
    } else if (!authLoading && !isAuthenticated) {
      console.log('🔄 useFCMTokenRefresh: User not authenticated, skipping token refresh monitoring');
      // Clear any existing interval
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
    
    return () => {
      if (intervalRef.current) {
        console.log('🔄 useFCMTokenRefresh: Cleaning up token refresh monitoring');
        clearInterval(intervalRef.current);
      }
    };
  }, [isAuthenticated, authLoading]);

  return {
    refreshToken: handleTokenRefresh
  };
};
