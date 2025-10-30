import React, { createContext, useContext, useEffect, useCallback, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { onMessage } from 'firebase/messaging';
import { messaging, registerServiceWorker } from '~/lib/firebase';
import { useFCMToken } from '~/hooks/fcm/useFCMToken';
import { useFCMTokenRefresh } from '~/hooks/fcm/useFCMTokenRefresh';
import { useDebouncedFCMHandler } from '~/hooks/fcm/useDebouncedFCM';
import { toast } from 'sonner';
import { MessageSquare, Bot, Monitor, Bell } from 'lucide-react';
import { trackFCMError } from '~/utils/errorTracker';

// Types
interface FCMContextType {
  fcmToken: string | null;
  tokenState: 'loading' | 'active' | 'error' | 'inactive';
  initializeFCM: () => Promise<void>;
  registerToken: () => Promise<boolean>;
}

interface FCMData {
  route?: string;
  platform?: string;
  sessionId?: string;
  chatId?: string;
  agentId?: string;
  channelType?: string;
  title?: string;
  body?: string;
  message?: string;
  messageData?: any;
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
  const navigate = useNavigate();
  const location = useLocation();
  
  // Use the new token management hooks
  const { token: fcmToken, error: tokenError, isLoading: tokenLoading } = useFCMToken();
  const { refreshToken } = useFCMTokenRefresh();
  
  // Determine token state based on hook results
  const tokenState = tokenLoading ? 'loading' : 
                    tokenError ? 'error' : 
                    fcmToken ? 'active' : 'inactive';

  // Initialize FCM (now handled by useFCMToken hook)
  const initializeFCM = useCallback(async () => {
    console.log('🔥 FCMProvider: FCM initialization handled by useFCMToken hook');
    // Token initialization is now handled by the useFCMToken hook
  }, []);

  // Register FCM token with backend (now handled by useFCMToken hook)
  const registerToken = useCallback(async (): Promise<boolean> => {
    console.log('📡 FCMProvider: Token registration handled by useFCMToken hook');
    return !!fcmToken;
  }, [fcmToken]);

  // Use debounced handler for message processing
  const { debouncedHandler } = useDebouncedFCMHandler(
    (messages) => {
      console.log(`📦 Processing ${messages.length} FCM messages in batch`);
      
      try {
        messages.forEach((message) => {
          routeMessage(message);
        });
        
        console.log(`✅ Processed batch of ${messages.length} messages`);
      } catch (error) {
        console.error('❌ Error processing message batch:', error);
        trackFCMError(error as Error, {
          component: 'FCMProvider',
          action: 'processBatch'
        });
      }
    },
    {
      delay: 300, // 300ms debounce delay
      maxBatchSize: 5, // Process immediately if 5+ messages
      onBatchProcessed: (messages) => {
        console.log(`✅ Processed batch of ${messages.length} messages`);
      }
    }
  );

  // Route messages based on payload using React Router v7 Navigation API
  const routeMessage = useCallback((payload: any) => {
    try {
      console.log('📨 FCMProvider: Received message:', payload);
      
      const data: FCMData = payload.data || {};
      const { route, platform, sessionId, chatId, channelType, title, body, message, messageData, agentId } = data;
      
      const currentRoute = location.pathname;
      const targetRoute = route || '/';
      
      // Check if user is already on the target route (exact match)
      const isOnTargetRoute = currentRoute === targetRoute;
      
      console.log('🎯 FCMProvider: Routing message:', {
        route,
        platform,
        currentRoute,
        targetRoute,
        isOnTargetRoute,
        chatId,
        channelType,
        agentId
      });
      
      // Get message type based on route
      const messageType = getMessageType(targetRoute);
      
      if (isOnTargetRoute) {
        // User is on target route - dispatch specific custom events for in-page updates
        console.log('📍 FCMProvider: User on target route, dispatching specific event');
        
        // Dispatch platform-specific events
        const eventName = getPlatformEventName(targetRoute, platform);
        window.dispatchEvent(new CustomEvent(eventName, {
          detail: { 
            ...data, 
            type: messageType,
            payload: payload,
            timestamp: Date.now()
          }
        }));
      } else {
        // User is elsewhere - show notification and allow navigation
        console.log('🔔 FCMProvider: User not on target route, showing notification');
        handleNavigationNotification(data, targetRoute, messageType);
      }
    } catch (error: any) {
      console.error('❌ FCMProvider: Error routing message:', error);
      trackFCMError(error, {
        component: 'FCMProvider',
        action: 'routeMessage',
        platform: payload?.data?.platform,
        sessionId: payload?.data?.sessionId
      });
      
      // Show generic error notification
      toast('Message Error', {
        description: 'Failed to process notification. Please refresh the page.',
        duration: 5000
      });
    }
  }, [location, navigate]);

  // Get message type based on route
  const getMessageType = (route: string): string => {
    const routeMap: Record<string, string> = {
      '/webchat': 'WEBCHAT_MESSAGE',
      '/chat': 'WEBCHAT_MESSAGE',
      '/playground': 'PLAYGROUND_MESSAGE',
      '/chat-playground': 'PLAYGROUND_MESSAGE',
      '/monitor': 'MONITOR_MESSAGE',
      '/chat-monitor': 'MONITOR_MESSAGE',
      '/dashboard': 'DASHBOARD_MESSAGE',
      '/agents': 'AGENT_MESSAGE'
    };
    return routeMap[route] || 'GENERIC_MESSAGE';
  };

  // Get platform-specific event name
  const getPlatformEventName = (route: string, platform?: string): string => {
    const routeMap: Record<string, string> = {
      '/webchat': 'webchat-message',
      '/chat': 'webchat-message',
      '/playground': 'playground-message',
      '/chat-playground': 'playground-message',
      '/monitor': 'monitor-message',
      '/chat-monitor': 'monitor-message',
      '/dashboard': 'dashboard-message',
      '/agents': 'agent-message'
    };
    
    const eventName = routeMap[route];
    if (eventName) return eventName;
    
    // Fallback based on platform
    switch (platform) {
      case 'webchat': return 'webchat-message';
      case 'playground': return 'playground-message';
      case 'dashboard': return 'dashboard-message';
      default: return 'fcm-message';
    }
  };

  // Handle navigation notifications with proper URL building
  const handleNavigationNotification = (data: FCMData, targetRoute: string, messageType: string) => {
    const { chatId, channelType, agentId, title, body } = data;
    
    // Build URL with search params
    const searchParams = new URLSearchParams();
    if (chatId) searchParams.set('chatId', chatId);
    if (channelType) searchParams.set('channel', channelType);
    if (agentId) searchParams.set('agentId', agentId);
    
    const targetPath = `${targetRoute}${searchParams.toString() ? '?' + searchParams.toString() : ''}`;
    
    // Prepare navigation state
    const navigationState = {
      fromNotification: true,
      messageData: data,
      messageType: messageType,
      timestamp: Date.now(),
      shouldFocus: true
    };
    
    // Show notification with navigation
    showNavigationNotification(
      title || 'New Message', 
      body || 'You have a new notification', 
      targetPath, 
      navigationState, 
      messageType
    );
  };

  // Show notification with navigation action
  const showNavigationNotification = (
    title: string, 
    body: string, 
    targetPath: string, 
    navigationState: any,
    messageType: string
  ) => {
    const handleNavigation = () => {
      console.log('🧭 FCMProvider: Navigating to:', targetPath, 'with state:', navigationState);
      navigate(targetPath, { 
        state: navigationState,
        replace: false // Allow back navigation
      });
    };

    // Get appropriate icon based on message type
    const getIconForMessageType = (type: string) => {
      switch (type) {
        case 'WEBCHAT_MESSAGE': return MessageSquare;
        case 'PLAYGROUND_MESSAGE': return Bot;
        case 'MONITOR_MESSAGE': return Monitor;
        case 'DASHBOARD_MESSAGE': return Bell;
        default: return Bell;
      }
    };

    const Icon = getIconForMessageType(messageType);
    
    showInAppNotification(title, body, handleNavigation, Icon);
  };

  const showInAppNotification = (title: string, body: string, onClick: () => void, Icon?: React.ComponentType<any>) => {
    console.log('🔔 FCMProvider: Showing in-app notification:', { title, body });
    
    // Use Sonner toast for consistent styling with icon
    toast(title, {
      description: body,
      action: {
        label: 'View',
        onClick: onClick
      },
      duration: 5000,
      className: 'cursor-pointer',
      icon: Icon ? <Icon className="w-4 h-4" /> : undefined
    });
  };

  // Initialize FCM on mount (now handled by useFCMToken hook)
  useEffect(() => {
    console.log('🔥 FCMProvider: FCM initialization handled by useFCMToken hook');
    
    // Register service worker for background notifications
    registerServiceWorker().catch((error) => {
      console.error('❌ FCMProvider: Service worker registration failed:', error);
    });
    
    // Token initialization is now handled by the useFCMToken hook
  }, []);

  // Listen for foreground messages
  useEffect(() => {
    if (tokenState !== 'active' || !messaging) {
      return;
    }
    
    console.log('👂 FCMProvider: Setting up debounced message listener...');
    
    const unsubscribe = onMessage(messaging, (payload) => {
      console.log('📨 FCMProvider: Foreground message received:', payload);
      debouncedHandler(payload);
    });

    return () => {
      console.log('🔇 FCMProvider: Cleaning up message listener');
      unsubscribe();
    };
  }, [tokenState, debouncedHandler]);

  const value: FCMContextType = {
    fcmToken,
    tokenState,
    initializeFCM,
    registerToken
  };

  return (
    <FCMContext.Provider value={value}>
      {children}
    </FCMContext.Provider>
  );
};
