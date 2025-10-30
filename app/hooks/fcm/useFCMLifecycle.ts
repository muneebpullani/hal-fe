import { useState, useEffect, useCallback, useRef } from 'react';
import { getFCMToken } from '~/lib/firebase';
import { apiClient } from '~/lib/api/client';

export type FCMTokenState = 'loading' | 'active' | 'expired' | 'error' | 'inactive';

export interface FCMLifecycleOptions {
  /** Platform identifier for FCM token isolation */
  platform: 'dashboard' | 'webchat' | 'playground';
  /** Session ID for FCM token registration */
  sessionId?: string;
  /** User ID for FCM token registration */
  userId?: string;
  /** Tenant ID for FCM token registration */
  tenantId?: string;
  /** Whether to enable debug logging */
  enableDebugLogging?: boolean;
  /** Auto-refresh interval in milliseconds (default: 6 hours, playground: 1 hour) */
  refreshIntervalMs?: number;
  /** Whether to automatically register token on initialization */
  autoRegister?: boolean;
}

export interface FCMLifecycleReturn {
  /** Current FCM token */
  fcmToken: string | null;
  /** Current token state */
  tokenState: FCMTokenState;
  /** Register FCM token with backend */
  registerToken: (token: string) => Promise<boolean>;
  /** Refresh FCM token */
  refreshToken: () => Promise<boolean>;
  /** Cleanup FCM token */
  cleanupToken: () => Promise<boolean>;
  /** Validate FCM token */
  validateToken: () => Promise<boolean>;
  /** Get token status */
  getTokenStatus: () => FCMTokenState;
}

/**
 * Unified FCM Lifecycle Hook
 * 
 * Provides comprehensive FCM token management with platform isolation,
 * automatic refresh, validation, and cleanup capabilities.
 */
export function useFCMLifecycle(options: FCMLifecycleOptions): FCMLifecycleReturn {
  const {
    platform,
    sessionId,
    userId,
    tenantId,
    enableDebugLogging = false,
    refreshIntervalMs = platform === 'playground' ? 60 * 60 * 1000 : 6 * 60 * 60 * 1000, // 1 hour for playground, 6 hours for others
    autoRegister = true
  } = options;

  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [tokenState, setTokenState] = useState<FCMTokenState>('loading');
  const refreshIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isInitializedRef = useRef(false);

  // Debug logging helper
  const debugLog = useCallback((message: string, data?: any) => {
    if (enableDebugLogging) {
      console.log(`[FCM-${platform.toUpperCase()}] ${message}`, data || '');
    }
  }, [enableDebugLogging, platform]);

  // Register FCM token with backend
  const registerToken = useCallback(async (token: string): Promise<boolean> => {
    try {
      debugLog('Registering FCM token with backend', { token: token.substring(0, 20) + '...' });
      
      const registrationData: any = {
        fcm_token: token,
        platform: platform,
        device_info: {
          user_agent: navigator.userAgent,
          platform: 'web',
          timestamp: Date.now()
        }
      };

      // Require a real backend-issued sessionId for webchat/playground; dashboard doesn't need it
      if ((platform === 'webchat' || platform === 'playground') && !sessionId) {
        debugLog('Missing sessionId; skipping FCM registration for now');
        setTokenState('loading'); // Keep as loading instead of inactive
        return false;
      }
      
      // For dashboard, we don't need sessionId but we need userId
      if (platform === 'dashboard' && !userId) {
        debugLog('Missing userId for dashboard; skipping FCM registration');
        setTokenState('inactive');
        return false;
      }
      
      if (sessionId) {
        registrationData.session_id = sessionId;
      }
      if (userId) {
        registrationData.user_id = userId;
      }
      if (tenantId) {
        registrationData.tenant_id = tenantId;
      }

      // Use webchat registration endpoint for webchat and playground so we can bind to session_id
      // Dashboard uses auth-protected endpoint with user_id
      const endpoint = (platform === 'webchat' || platform === 'playground')
        ? '/web-chat/register-fcm-token'
        : '/auth/dashboard/register-fcm';

      await apiClient.post(endpoint, registrationData);
      
      debugLog('FCM token registered successfully');
      setFcmToken(token);
      setTokenState('active');
      return true;
      
    } catch (error) {
      debugLog('Failed to register FCM token', error);
      setTokenState('error');
      return false;
    }
  }, [platform, sessionId, userId, tenantId, debugLog]);

  // Refresh FCM token
  const refreshToken = useCallback(async (): Promise<boolean> => {
    try {
      debugLog('Refreshing FCM token');
      setTokenState('loading');
      
      const token = await getFCMToken(platform);
      
      if (token) {
        debugLog('New FCM token received', { token: token.substring(0, 20) + '...' });
        
        if (autoRegister) {
          const registered = await registerToken(token);
          if (registered) {
            debugLog('FCM token refreshed and registered');
            return true;
          } else {
            debugLog('FCM token refreshed but registration failed');
            setTokenState('error');
            return false;
          }
        } else {
          setFcmToken(token);
          setTokenState('active');
          debugLog('FCM token refreshed (not auto-registered)');
          return true;
        }
      } else {
        debugLog('No FCM token available - notification permission may be denied');
        setTokenState('inactive');
        return false;
      }
      
    } catch (error) {
      debugLog('Failed to refresh FCM token', error);
      setTokenState('error');
      return false;
    }
  }, [autoRegister, registerToken, debugLog]);

  // Cleanup FCM token
  const cleanupToken = useCallback(async (): Promise<boolean> => {
    try {
      debugLog('Cleaning up FCM token');
      
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
      
      setFcmToken(null);
      setTokenState('inactive');
      
      // Clear localStorage token to prevent stale token usage
      const storageKey = `fcmToken_${platform}`;
      localStorage.removeItem(storageKey);
      debugLog('Cleared localStorage FCM token', { storageKey });
      
      debugLog('FCM token cleaned up');
      return true;
      
    } catch (error) {
      debugLog('Failed to cleanup FCM token', error);
      return false;
    }
  }, [debugLog, platform]);

  // Validate FCM token
  const validateToken = useCallback(async (): Promise<boolean> => {
    try {
      debugLog('Validating FCM token');
      
      if (!fcmToken) {
        debugLog('No FCM token to validate');
        setTokenState('inactive');
        return false;
      }
      
      // Check if token is still valid by attempting to refresh
      const refreshed = await refreshToken();
      
      if (refreshed) {
        debugLog('FCM token validation successful');
        return true;
      } else {
        debugLog('FCM token validation failed');
        setTokenState('expired');
        return false;
      }
      
    } catch (error) {
      debugLog('FCM token validation error', error);
      setTokenState('error');
      return false;
    }
  }, [fcmToken, refreshToken, debugLog]);

  // Get token status
  const getTokenStatus = useCallback((): FCMTokenState => {
    return tokenState;
  }, [tokenState]);

  // Initialize FCM lifecycle
  useEffect(() => {
    if (isInitializedRef.current) {
      debugLog('FCM lifecycle already initialized, skipping');
      return;
    }
    
    debugLog('Starting FCM lifecycle initialization');
    isInitializedRef.current = true;
    
    const initializeFCM = async () => {
      try {
        debugLog('Initializing FCM lifecycle');
        
        // Check notification support
        if (!('Notification' in window)) {
          debugLog('Notifications not supported in this browser');
          setTokenState('inactive');
          return;
        }
        
        // Check if we're in a browser environment
        if (typeof window === 'undefined') {
          debugLog('Not in browser environment, skipping FCM initialization');
          setTokenState('inactive');
          return;
        }
        
        // Check notification permission
        const permission = Notification.permission;
        debugLog('Notification permission status', permission);
        
        if (permission === 'denied') {
          debugLog('Notification permission denied by user');
          setTokenState('inactive');
          return;
        }
        
        // Request permission if not granted
        if (permission === 'default') {
          debugLog('Requesting notification permission');
          const newPermission = await Notification.requestPermission();
          debugLog('Notification permission result', newPermission);
          
          if (newPermission !== 'granted') {
            debugLog('Notification permission not granted');
            setTokenState('inactive');
            return;
          }
        }
        
        // Get and register FCM token
        try {
          const refreshed = await refreshToken();
          
          if (refreshed) {
            debugLog('FCM lifecycle initialized successfully');
            
            // Set up periodic refresh
            refreshIntervalRef.current = setInterval(() => {
              debugLog('Periodic FCM token refresh triggered');
              refreshToken();
            }, refreshIntervalMs);
            
          } else {
            debugLog('FCM lifecycle initialization failed - token refresh returned false');
            setTokenState('inactive');
          }
        } catch (tokenError) {
          debugLog('FCM token initialization error', tokenError);
          setTokenState('inactive');
        }
        
      } catch (error) {
        debugLog('FCM lifecycle initialization error', error);
        setTokenState('error');
      }
    };
    
    initializeFCM();
    
    // Cleanup on unmount
    return () => {
      debugLog('Cleaning up FCM lifecycle');
      if (refreshIntervalRef.current) {
        clearInterval(refreshIntervalRef.current);
        refreshIntervalRef.current = null;
      }
      isInitializedRef.current = false; // Reset initialization flag
    };
  }, []); // Remove dependencies to prevent infinite re-initialization

  // Retry FCM registration when sessionId becomes available
  useEffect(() => {
    if (sessionId && tokenState === 'loading' && autoRegister) {
      debugLog('SessionId became available, retrying FCM registration');
      refreshToken();
    }
  }, [sessionId, tokenState, autoRegister, refreshToken, debugLog]);

  return {
    fcmToken,
    tokenState,
    registerToken,
    refreshToken,
    cleanupToken,
    validateToken,
    getTokenStatus
  };
}
