/**
 * FCM Provider (New Slim Version)
 * 
 * Responsibilities:
 * - Initialize FCM messaging
 * - Listen for foreground messages
 * - Route messages to event system
 * - Provide token management
 * 
 * Removed:
 * - Direct navigation logic (handled by components)
 * - Toast notifications (handled by components)
 * - Event mapping logic (moved to messageRouter)
 * - Debouncing (moved to messageRouter if needed)
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onMessage } from 'firebase/messaging';
import { messaging, registerServiceWorker } from '~/lib/firebase';
import { useFCMToken } from '~/hooks/fcm/useFCMToken';
import { useFCMTokenRefresh } from '~/hooks/fcm/useFCMTokenRefresh';
import { routeFCMMessage } from '~/lib/fcm/messageRouter';
import { dispatchFCMEvent } from '~/utils/fcm';
import { FCM_EVENTS } from '~/constants/fcm';
import { trackFCMError } from '~/utils/errorTracker';

// Context type
interface FCMContextType {
  fcmToken: string | null;
  tokenState: 'loading' | 'active' | 'error' | 'inactive';
  initializeFCM: () => Promise<void>;
  registerToken: () => Promise<boolean>;
}

const FCMContext = createContext<FCMContextType | undefined>(undefined);

export const useFCM = () => {
  const context = useContext(FCMContext);
  if (!context) {
    throw new Error('useFCM must be used within an FCMProvider');
  }
  return context;
};

export const FCMProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isInitialized, setIsInitialized] = useState(false);

  // Use token management hooks
  const { token: fcmToken, error: tokenError, isLoading: tokenLoading } = useFCMToken();
  const { refreshToken } = useFCMTokenRefresh();

  // Determine token state
  const tokenState = tokenLoading ? 'loading' :
                    tokenError ? 'error' :
                    fcmToken ? 'active' : 'inactive';

  // Initialize FCM
  const initializeFCM = useCallback(async () => {
    try {
      console.log('🔥 FCM initializing...');
      
      // Register service worker
      await registerServiceWorker();
      
      setIsInitialized(true);
      
      console.log('✅ FCM initialized successfully');
      
      // Dispatch initialization event
      dispatchFCMEvent(FCM_EVENTS.SYSTEM.INITIALIZATION_COMPLETE, {
        platform: 'system',
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      console.error('❌ FCM initialization failed:', error);
      
      trackFCMError(error as Error, {
        component: 'FCMProvider',
        action: 'initialize'
      });
      
      dispatchFCMEvent(FCM_EVENTS.SYSTEM.INITIALIZATION_FAILED, {
        platform: 'system',
        error: {
          code: 'INIT_FAILED',
          message: error instanceof Error ? error.message : 'Unknown error',
        },
        timestamp: new Date().toISOString(),
      });
    }
  }, []);

  // Register token
  const registerToken = useCallback(async (): Promise<boolean> => {
    return !!fcmToken;
  }, [fcmToken]);

  // Listen for foreground messages
  useEffect(() => {
    if (!isInitialized || !messaging) {
      return;
    }

    console.log('🎧 FCM setting up foreground message listener');

    const unsubscribe = onMessage(messaging, (payload) => {
      console.log('📨 FCM foreground message received:', payload);
      
      try {
        // Route message through the message router
        routeFCMMessage(payload as any);
      } catch (error) {
        console.error('❌ Error routing FCM message:', error);
        
        trackFCMError(error as Error, {
          component: 'FCMProvider',
          action: 'routeMessage',
          payload: payload.data
        });
        
        dispatchFCMEvent(FCM_EVENTS.SYSTEM.ERROR, {
          platform: 'system',
          error: {
            code: 'MESSAGE_ROUTING_ERROR',
            message: error instanceof Error ? error.message : 'Unknown error',
          },
          timestamp: new Date().toISOString(),
        });
      }
    });

    return () => {
      console.log('🔇 FCM cleaning up message listener');
      unsubscribe();
    };
  }, [isInitialized]);

  // Auto-initialize on mount
  useEffect(() => {
    initializeFCM();
  }, [initializeFCM]);

  // Dispatch token events
  useEffect(() => {
    if (fcmToken) {
      dispatchFCMEvent(FCM_EVENTS.SYSTEM.TOKEN_REGISTERED, {
        platform: 'system',
        action: 'registered',
        timestamp: new Date().toISOString(),
      });
    } else if (tokenError) {
      dispatchFCMEvent(FCM_EVENTS.SYSTEM.TOKEN_FAILED, {
        platform: 'system',
        action: 'failed',
        error: {
          code: 'TOKEN_ERROR',
          message: tokenError.message || 'Token registration failed',
        },
        timestamp: new Date().toISOString(),
      });
    }
  }, [fcmToken, tokenError]);

  const value: FCMContextType = {
    fcmToken,
    tokenState,
    initializeFCM,
    registerToken,
  };

  return (
    <FCMContext.Provider value={value}>
      {children}
    </FCMContext.Provider>
  );
};

export default FCMProvider;

