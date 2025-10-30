import { useState, useEffect } from 'react';
import { getToken, onMessage, deleteToken } from 'firebase/messaging';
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

interface FCMTokenState {
  token: string | null;
  error: string | null;
  isLoading: boolean;
  isSupported: boolean;
  isPermissionGranted: boolean;
  isTokenRegistered: boolean;
  permissionState: 'default' | 'granted' | 'denied';
}

export const useFCMToken = () => {
  const { isAuthenticated, isLoading: authLoading } = useOptionalAuth();
  const { platform, shouldRegisterFCM } = usePlatform();
  const [state, setState] = useState<FCMTokenState>({
    token: null,
    error: null,
    isLoading: true,
    isSupported: false,
    isPermissionGranted: false,
    isTokenRegistered: false,
    permissionState: 'default'
  });
  
  const [hasAttemptedPermission, setHasAttemptedPermission] = useState(false);
  const [isPermissionBlocked, setIsPermissionBlocked] = useState(false);

  const reportError = (error: Error, context: string) => {
    console.error(`❌ FCM Error [${context}]:`, error);
    
    // In production, you might want to send this to an error tracking service
    if (process.env.NODE_ENV === 'production') {
      // Example: Sentry.captureException(error, { tags: { context } });
      console.error('🚨 Production Error:', { error: error.message, context });
    }
  };

  const registerToken = async (token: string): Promise<boolean> => {
    try {
      // Skip registration if not on a platform route
      if (!platform || !shouldRegisterFCM) {
        console.log('ℹ️ useFCMToken: Not on a platform route, skipping token registration');
        return false;
      }

      console.log(`📡 useFCMToken: Registering token with backend for platform: ${platform}...`);
      
      const response = await apiClient.post('/auth/dashboard/register-fcm', {
        fcm_token: token,
        platform: platform,  // ✅ Dynamic platform based on current route
        device_info: {
          userAgent: navigator.userAgent,
          platform: 'web',
          timestamp: new Date().toISOString(),
          deviceId: getDeviceId() // Unique device identifier
        }
      });
      
      // Check if response indicates success (apiClient.post returns response.data)
      if (response && (response as any).success !== false) {
        console.log(`✅ useFCMToken: Token registered successfully for platform: ${platform}`);
        // Cache locally only after successful backend registration
        localStorage.setItem('fcm_token', token);
        localStorage.setItem('fcm_token_platform', platform); // Track which platform the token is registered for
        setState(prev => ({ ...prev, isTokenRegistered: true }));
        return true;
      } else {
        throw new Error(`TOKEN_REGISTRATION_FAILED: ${(response as any)?.message || 'Unknown error'}`);
      }
    } catch (error: any) {
      console.error('❌ useFCMToken: Token registration error:', error);
      reportError(error, 'TOKEN_REGISTRATION');
      setState(prev => ({ ...prev, error: error.message }));
      return false;
    }
  };

  const getDeviceId = (): string => {
    // Generate a unique device identifier
    let deviceId = localStorage.getItem('device_id');
    if (!deviceId) {
      deviceId = `device_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      localStorage.setItem('device_id', deviceId);
    }
    return deviceId;
  };

  const initToken = async () => {
    try {
      setState(prev => ({ ...prev, isLoading: true, error: null }));
      
      // Check if notifications are supported
      if (!('Notification' in window)) {
        throw new Error('NOTIFICATIONS_NOT_SUPPORTED');
      }
      setState(prev => ({ ...prev, isSupported: true }));

      // Check if service worker is supported
      if (!('serviceWorker' in navigator)) {
        throw new Error('SERVICE_WORKER_NOT_SUPPORTED');
      }

      // Check permission
      let permission = Notification.permission;
      setState(prev => ({ ...prev, permissionState: permission }));
      
      // Mark as attempted if permission is already denied/blocked
      if (permission !== 'default') {
        setHasAttemptedPermission(true);
        if (permission !== 'granted') {
          setIsPermissionBlocked(true);
        }
      }
      
      if (permission === 'default') {
        console.log('🔔 useFCMToken: Requesting notification permission...');
        permission = await Notification.requestPermission();
        setState(prev => ({ ...prev, permissionState: permission }));
        setHasAttemptedPermission(true);
      }
      
      if (permission !== 'granted') {
        setIsPermissionBlocked(true);
        setHasAttemptedPermission(true);
        console.log(`ℹ️ useFCMToken: Notification permission is ${permission} - stopping FCM initialization`);
        setState(prev => ({ ...prev, isLoading: false }));
        return; // Stop here, don't throw error
      }
      setState(prev => ({ ...prev, isPermissionGranted: true }));
      setIsPermissionBlocked(false);

      console.log('🔥 useFCMToken: Getting FCM token...');
      if (!messaging) {
        throw new Error('MESSAGING_NOT_INITIALIZED');
      }
      
      // Delete any existing token first to ensure we get a fresh token with correct VAPID key
      // This is important when VAPID key changes or tokens become stale
      try {
        await deleteToken(messaging);
        console.log('🧹 useFCMToken: Deleted old FCM token (if any)');
      } catch (deleteErr) {
        console.log('ℹ️ useFCMToken: No old token to delete or deletion failed (this is okay)');
      }
      
      const currentToken = await getToken(messaging, {
        vapidKey: 'BD26dlPvE7w3Tr1TxnICUVVufiCavo7oAeelkiXmSaJeXAYpk2PPau4lQTPG8_XDcWRjRBLdfY1rHfZDq32a2IY'
      });

      if (!currentToken) {
        throw new Error('TOKEN_GENERATION_FAILED');
      }

      console.log('✅ useFCMToken: FCM token generated');
      setState(prev => ({ ...prev, token: currentToken }));
      
      // Send to backend
      const registered = await registerToken(currentToken);
      if (!registered) {
        throw new Error('TOKEN_REGISTRATION_FAILED');
      }

      setState(prev => ({ ...prev, isLoading: false }));
    } catch (err: any) {
      console.error('❌ useFCMToken: Token initialization error:', err);
      reportError(err, 'TOKEN_INITIALIZATION');
      setState(prev => ({ 
        ...prev, 
        error: err.message || 'Failed to initialize FCM token',
        isLoading: false 
      }));
    }
  };

  useEffect(() => {
    // Only initialize FCM token after authentication is complete
    if (!authLoading && !isPermissionBlocked) {
      if (isAuthenticated && (platform === 'webchat' || platform === 'playground')) {
        if (!hasAttemptedPermission) {
          console.log(`🔐 useFCMToken: User authenticated on ${platform} route, initializing FCM token...`);
          initToken();
        } else {
          console.log(`🔐 useFCMToken: Permission already attempted, skipping retry`);
          setState(prev => ({ ...prev, isLoading: false }));
        }
      } else if (!isAuthenticated) {
        console.log('🔐 useFCMToken: User not authenticated, skipping FCM initialization');
        setState(prev => ({ 
          ...prev, 
          isLoading: false,
          error: null // Clear any previous errors
        }));
      } else {
        console.log('ℹ️ useFCMToken: Not on a platform route that requires FCM, skipping FCM initialization');
        setState(prev => ({ 
          ...prev, 
          isLoading: false 
        }));
      }
    }
  }, [isAuthenticated, authLoading, platform, hasAttemptedPermission, isPermissionBlocked]);

  // Re-register token when platform changes
  useEffect(() => {
    const handlePlatformChange = async () => {
      if (!platform || !isAuthenticated || !state.token) {
        return;
      }

      const lastPlatform = localStorage.getItem('fcm_token_platform');
      
      // Re-register if platform has changed
      if (lastPlatform && lastPlatform !== platform) {
        console.log(`🔄 useFCMToken: Platform changed from ${lastPlatform} to ${platform}, re-registering token...`);
        await registerToken(state.token);
      }
    };

    handlePlatformChange();
  }, [platform, isAuthenticated, state.token]);

  return { 
    token: state.token, 
    error: state.error, 
    isLoading: state.isLoading,
    isSupported: state.isSupported,
    isPermissionGranted: state.isPermissionGranted,
    isTokenRegistered: state.isTokenRegistered,
    permissionState: state.permissionState,
    registerToken,
    retry: initToken // Allow manual retry
  };
};
