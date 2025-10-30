import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { authenticateUser as apiAuthenticateUser, sendMessage, getBrowserInfo } from '~/lib/chatbox/api-service';
import type { WebChatMessage, SendMessageResponse } from '~/types/chatbox/api';
import { signInWebchatUser, signInAnonymously } from '~/lib/firebase';
import { 
  getStoredSession, 
  createNewSession, 
  updateSessionWithAuthData, 
  updateSessionActivity,
  clearStoredSession,
  hasValidSessionForTenant,
  type WebchatSession 
} from '~/lib/chatbox/session-manager';
import { getCustomClaims, getUserType, isWebchatUser, type CustomClaims } from '~/utils/firebaseCustomClaims';

interface ChatboxContextType {
  tenantSlug: string;
  tenantId: string | null;
  isLoading: boolean;
  error: string | null;
  sessionId: string | null;
  sendChatMessage: (message: string, userData?: { userName?: string; userType?: string }, mediaId?: string, mediaCaption?: string) => Promise<SendMessageResponse>;
  refreshAuthentication: () => Promise<void>;
  
  // ✅ NEW: Custom claims support for webchat
  customClaims: CustomClaims | null;
  userType: ReturnType<typeof getUserType>;
}

const ChatboxContext = createContext<ChatboxContextType | undefined>(undefined);

interface ChatboxProviderProps {
  children: ReactNode;
  tenantSlug: string;
}

export function ChatboxProvider({ children, tenantSlug }: ChatboxProviderProps) {
  const [tenantId, setTenantId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [webchatUser, setWebchatUser] = useState<any>(null);
  const [currentSession, setCurrentSession] = useState<WebchatSession | null>(null);
  
  // ✅ NEW: Custom claims state for webchat
  const [customClaims, setCustomClaims] = useState<CustomClaims | null>(null);
  const [userType, setUserType] = useState<ReturnType<typeof getUserType>>(null);

  // Log Firebase project being used for chat management
  console.log('💬 ChatboxProvider Initialized - Using Unified Firebase with custom claims support');

      const authenticateUser = async () => {
        try {
          setIsLoading(true);
          setError(null);
          
          console.log('ChatboxContext - Starting authentication for:', tenantSlug);
          
          // First, check if we have a valid stored session for this tenant
          const storedSession = getStoredSession();
          
          if (storedSession && storedSession.tenantSlug === tenantSlug && storedSession.isAuthenticated) {
            console.log('🔄 Found cached session, validating with backend...');
            
            // Always validate with backend to ensure webchat is still enabled
            try {
              const authResponse = await apiAuthenticateUser(tenantSlug, {
                authType: 'guest',
                userIdentifier: undefined,
                session_id: storedSession.sessionId,
              });
              
              if (authResponse.status === 'success' && authResponse.data) {
                // Backend validation successful, restore session
                const user = await signInWebchatUser(authResponse.data.firebase_custom_token);
                setWebchatUser(user);
                setTenantId(authResponse.data.tenant_info.tenant_id);
                setIsAuthenticated(true);
                
                // Update session with fresh auth data
                const updatedSession = updateSessionWithAuthData(storedSession, {
                  tenantId: authResponse.data.tenant_info.tenant_id,
                  userId: user.uid,
                  firebaseCustomToken: authResponse.data.firebase_custom_token
                });
                setCurrentSession(updatedSession);
                
                console.log('✅ Session validated and restored:', {
                  sessionId: storedSession.sessionId,
                  tenantSlug,
                  tenantId: authResponse.data.tenant_info.tenant_id,
                  webchatUserId: user.uid
                });
                
                updateSessionActivity(storedSession.sessionId);
                return;
              } else {
                console.warn('⚠️ Backend validation failed, clearing cached session');
                clearStoredSession();
                setCurrentSession(null);
              }
            } catch (validationError) {
              console.warn('⚠️ Backend validation failed, clearing cached session:', validationError);
              clearStoredSession();
              setCurrentSession(null);
            }
          }
          
          // Create new session or use existing unauthenticated session
          let session = storedSession;
          if (!session || session.tenantSlug !== tenantSlug) {
            session = createNewSession(tenantSlug);
            setCurrentSession(session);
          }
          
          console.log('🔄 Attempting backend custom token authentication...');
          const authResponse = await apiAuthenticateUser(tenantSlug, {
            authType: 'guest',
            userIdentifier: undefined, // Let backend generate anonymous user
            session_id: session.sessionId,
          });
          
          if (authResponse.status === 'success' && authResponse.data) {
            // Sign in with the custom token from backend
            const user = await signInWebchatUser(authResponse.data.firebase_custom_token);
            setWebchatUser(user);
            setTenantId(authResponse.data.tenant_info.tenant_id);
            setIsAuthenticated(true);
            
            // Update session with auth data
            const updatedSession = updateSessionWithAuthData(session, {
              tenantId: authResponse.data.tenant_info.tenant_id,
              userId: user.uid,
              firebaseCustomToken: authResponse.data.firebase_custom_token
            });
            setCurrentSession(updatedSession);
            
            console.log('✅ Backend custom token authentication successful:', {
              tenantSlug,
              tenantId: authResponse.data.tenant_info.tenant_id,
              webchatUserId: user.uid,
              sessionId: session.sessionId,
              hasCustomClaims: !!user.customClaims
            });
          } else {
            throw new Error(authResponse.message || 'Authentication failed');
          }
          
        } catch (err) {
          const errorMessage = err instanceof Error ? err.message : 'Failed to authenticate';
          setError(errorMessage);
          console.error('❌ Authentication failed:', errorMessage);
          setIsAuthenticated(false);
          
          // Clear invalid session on auth failure
          clearStoredSession();
          setCurrentSession(null);
        } finally {
          setIsLoading(false);
        }
      };

  const sendChatMessage = async (
    message: string, 
    _userData?: { userName?: string; userType?: string },
    mediaId?: string,
    mediaCaption?: string
  ): Promise<SendMessageResponse> => {
    if (!isAuthenticated) {
      throw new Error('User not authenticated');
    }

    if (!webchatUser?.uid) {
      throw new Error('Webchat user not available');
    }

    // Debug log FCM token and Firebase project
    console.log('💬 ChatboxContext - Sending chat message with FCM token from Firebase Project: hal-ai-30790');
    console.log('💾 ChatboxContext - Stored FCM token:', localStorage.getItem('fcmToken_webchat'));

    // Get the FCM token from localStorage (webchat-specific)
    const currentFcmToken = localStorage.getItem('fcmToken_webchat');
    console.log('💬 ChatboxContext - Building message with FCM from Firebase Project: hal-ai-30790');
    console.log('🔑 Token Status:', {
      currentFcmToken: currentFcmToken ? 'present' : 'not available',
      storedToken: localStorage.getItem('fcmToken_webchat') ? 'present' : 'not available',
      notificationPermission: Notification.permission
    });

    // Validate that FCM token is available
    if (!currentFcmToken) {
      console.warn('⚠️ No FCM token available - AI responses may not be received');
      console.warn('⚠️ This usually means FCM registration is still in progress or failed');
      // Don't block message sending, but warn user
    }

    // Validate required fields before creating message data
    const userName = webchatUser?.displayName || webchatUser?.email || 'Anonymous';
    const userType = webchatUser?.isAnonymous ? 'guest' : 'registered';
    
    console.log('🔍 Validating message data:', {
      userName,
      userType,
      webchatUser: {
        uid: webchatUser?.uid,
        displayName: webchatUser?.displayName,
        email: webchatUser?.email,
        isAnonymous: webchatUser?.isAnonymous
      },
      message: message.substring(0, 50) + '...',
      tenantSlug
    });

    // Validate only the fields required by the backend
    if (!message.trim()) {
      throw new Error('Message cannot be empty');
    }

    // Backend expects a simplified payload structure (matching hal-api WebChatMessage model)
    const messageData = {
      message: message.trim(),
      fcm_token: currentFcmToken || null,
      media_id: mediaId || null,
      media_caption: mediaCaption || null,
    };

    // Debug log the final message data
    console.log('📤 ChatboxContext - Final message data with FCM from Firebase Project: hal-ai-30790');
    console.log('🔑 FCM Token in payload:', messageData.fcm_token ? 'present' : 'not available');
    console.log('👤 Webchat user ID:', webchatUser?.uid);
    console.log('📋 Simplified message data (matching backend):', messageData);
    console.log('📎 Media info:', { media_id: mediaId, media_caption: mediaCaption });
    console.log('📋 Complete message payload:', {
      message: messageData.message.substring(0, 50) + '...',
      fcm_token: messageData.fcm_token ? 'present' : 'not available',
      media_id: messageData.media_id,
      media_caption: messageData.media_caption
    });

    // Get Firebase ID token for authentication
    let firebaseIdToken: string | undefined;
    if (webchatUser) {
      try {
        firebaseIdToken = await webchatUser.getIdToken();
        console.log('🔐 Firebase ID token obtained for message sending');
      } catch (error) {
        console.error('Failed to get Firebase ID token:', error);
      }
    }

    return await sendMessage(messageData, firebaseIdToken);
  };

  const refreshAuthentication = async () => {
    console.log('🔄 Refreshing authentication...');
    await authenticateUser();
  };

  useEffect(() => {
    authenticateUser();
  }, [tenantSlug]);

  // Load custom claims when webchat user changes
  useEffect(() => {
    const loadCustomClaims = async () => {
      if (!webchatUser || !isAuthenticated) {
        setCustomClaims(null);
        setUserType(null);
        return;
      }

      try {
        // Force token refresh to get latest claims
        await webchatUser.getIdToken(true);

        // Get custom claims
        const claims = await getCustomClaims(webchatUser);
        const type = getUserType(claims);
        
        setCustomClaims(claims);
        setUserType(type);
        
        // Validate required claims
        if (!claims?.tenantSlug || !claims?.tenantId) {
          console.warn('⚠️ Missing required tenant claims:', {
            tenantSlug: claims?.tenantSlug,
            tenantId: claims?.tenantId
          });
        }
        
        if (!claims?.contactId || !claims?.sessionId) {
          console.warn('⚠️ Missing required webchat claims:', {
            contactId: claims?.contactId,
            sessionId: claims?.sessionId
          });
        }
        
        console.log('✅ Webchat custom claims loaded:', {
          userType: type,
          platform: claims?.platform,
          tenantId: claims?.tenantId,
          tenantSlug: claims?.tenantSlug,
          contactId: claims?.contactId,
          sessionId: claims?.sessionId
        });
      } catch (error) {
        console.error('❌ Error loading webchat custom claims:', error);
      }
    };

    loadCustomClaims();
  }, [webchatUser, isAuthenticated]);

  const value: ChatboxContextType = {
    tenantSlug,
    tenantId,
    isLoading,
    error,
    sessionId: currentSession?.sessionId || null,
    sendChatMessage,
    refreshAuthentication,
    customClaims,
    userType,
  };

  return (
    <ChatboxContext.Provider value={value}>
      {children}
    </ChatboxContext.Provider>
  );
}

export function useChatbox() {
  const context = useContext(ChatboxContext);
  if (context === undefined) {
    throw new Error('useChatbox must be used within a ChatboxProvider');
  }
  return context;
}
