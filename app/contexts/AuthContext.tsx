import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import type { AuthState, User, UserProfile, LoginCredentials, AuthError, SignupRequest, SignupResponse } from '../types/auth';
import { loginUser, logoutUser, getStoredToken, removeStoredToken, setStoredToken } from '../lib/auth/auth';
import { apiClient } from '../lib/api/client';
import { AUTH_ENDPOINTS } from '../lib/api/endpoints/auth';
import { signInWithGoogle as firebaseSignInWithGoogle, getFCMToken } from '../lib/firebase';
import type { UserState } from '../types/tenant';
import { getCustomClaims, getUserType, getPlatform, isDashboardUser, type CustomClaims } from '../utils/firebaseCustomClaims';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials | { auth_method: 'google'; google_token: string }) => Promise<void>;
  signup: (credentials: SignupRequest) => Promise<SignupResponse>;
  logout: () => Promise<void>;
  clearError: () => void;
  
  // ✅ NEW: Custom claims support
  customClaims: CustomClaims | null;
  userType: ReturnType<typeof getUserType>;
  platform: ReturnType<typeof getPlatform>;

  error: string | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  
  // Graceful handling for SSR and Safari
  if (!context) {
    // Check if we're in SSR or if the provider hasn't mounted yet
    if (typeof window === 'undefined') {
      // Return a safe default for SSR
      return {
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: true,
        customClaims: null,
        userType: null,
        platform: null,
        login: async () => {},
        signup: async () => ({ success: false, message: 'SSR mode' }),
        logout: async () => {},
        clearError: () => {},
        error: null,
      };
    }
    
    // For client-side, check if we're in Safari and provide graceful fallback
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    if (isSafari) {
      console.log('🍎 Safari: Auth context not available, using fallback (this is normal during initialization)');
      return {
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: true, // Set to true to indicate we're still loading
        customClaims: null,
        userType: null,
        platform: null,
        login: async () => {},
        signup: async () => ({ success: false, message: 'Safari fallback mode' }),
        logout: async () => {},
        clearError: () => {},
        error: null, // Don't show error during initialization
      };
    }
    
    // For other browsers, still throw the error but with more context
    console.error('🚨 Auth context not available:', {
      userAgent: navigator.userAgent,
      isSafari,
      windowDefined: typeof window !== 'undefined',
      contextAvailable: !!context
    });
    
    throw new Error('useAuth must be used within an AuthProvider');
  }
  
  return context;
}

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });
  const [error, setError] = useState<string | null>(null);
  
  // ✅ NEW: Custom claims state
  const [customClaims, setCustomClaims] = useState<CustomClaims | null>(null);
  const [userType, setUserType] = useState<ReturnType<typeof getUserType>>(null);
  const [platform, setPlatform] = useState<ReturnType<typeof getPlatform>>(null);
  
  const navigate = useNavigate();

  // Simple FCM cleanup function
  const cleanupFCM = async (): Promise<boolean> => {
    try {
      console.log('🧹 Starting FCM cleanup...');
      
      // Clear FCM tokens from localStorage
      const fcmKeys = ['fcm_token', 'fcmToken_dashboard', 'fcmToken_webchat', 'fcmToken_playground', 'fcmToken_unified'];
      fcmKeys.forEach(key => {
        if (localStorage.getItem(key)) {
          localStorage.removeItem(key);
        }
      });
      
      console.log('✅ FCM cleanup completed');
      return true;
    } catch (error) {
      console.warn('⚠️ FCM cleanup error:', error);
      return false;
    }
  };

  const clearError = () => setError(null);

  // Register FCM token after successful login for dashboard notifications
  const registerFCMTokenAfterLogin = async (userId: string): Promise<void> => {
    try {
      // Check if notifications are supported
      if ('Notification' in window) {
        // Request notification permission if not already granted
        let permission = Notification.permission;
        if (permission === 'default') {
          permission = await Notification.requestPermission();
        }
        
        if (permission === 'granted') {
          // Generate FCM token using custom Firebase authentication
          const fcmToken = await generateFCMTokenWithCustomAuth(userId);
          if (fcmToken) {
            // Register FCM token with backend using JWT authentication
            await apiClient.post('/auth/dashboard/register-fcm', {
              user_id: userId,
              fcm_token: fcmToken,
              platform: 'dashboard'
            });
            console.log('✅ FCM token registered for dashboard user:', userId);
          } else {
            console.log('ℹ️ FCM token not available for dashboard user');
          }
        } else {
          console.log('ℹ️ Notification permission not granted for dashboard');
        }
      } else {
        console.log('ℹ️ Notifications not supported in this browser');
      }
    } catch (error) {
      console.warn('⚠️ FCM token registration failed for dashboard (this is normal):', error);
      // Don't fail the login if FCM registration fails
      // This is expected behavior - FCM registration is optional
    }
  };

  // Generate FCM token using custom Firebase authentication
  const generateFCMTokenWithCustomAuth = async (userId: string): Promise<string | null> => {
    try {
      // Get custom token from backend for this user
      const customTokenResponse = await apiClient.post<{ custom_token: string | null; skip_fcm?: boolean }>('/auth/dashboard/generate-custom-token', {
        user_id: userId,
        platform: 'dashboard'
      });
      
      // Check if FCM token generation should be skipped
      if (customTokenResponse.skip_fcm) {
        console.log('ℹ️ FCM token generation skipped for user without Firebase UID');
        return null;
      }
      
      const customToken = customTokenResponse.custom_token;
      if (!customToken) {
        console.log('ℹ️ No custom token available for FCM generation');
        return null;
      }
      
      // Sign in to Firebase with custom token (use dashboard auth for platform users)
      const { signInDashboardUser } = await import('../lib/firebase');
      console.log('🔐 Signing in dashboard user with custom token for hal-ai-30790 project');
      await signInDashboardUser(customToken);
      
      // Note: FCM token generation is now handled by platform-specific hooks
      // (useFCMLifecycle for playground, ChatboxProvider for webchat)
      return null;
      
    } catch (error) {
      console.warn('FCM token generation with custom auth failed:', error);
      // This is expected behavior - FCM token generation is optional
      return null;
    }
  };






  const login = async (credentials: LoginCredentials | { auth_method: 'google'; google_token: string; fcm_token?: string }) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      setError(null);
      
      let response;
      
      if ('auth_method' in credentials && credentials.auth_method === 'google') {
        // Google authentication
        const apiResponse = await apiClient.post<{ user: UserProfile; access_token: string; token_type: string }>('/auth/dashboard/login', credentials);
        response = {
          user: apiResponse.user,
          access_token: apiResponse.access_token
        };
      } else {
        // Email/password authentication
        response = await loginUser(credentials as LoginCredentials);
      }
      
      // Convert UserProfile to User by mapping backend fields to frontend fields
      const user: User = {
        id: response.user._id,
        email: response.user.email,
        name: response.user.display_name,
        role: response.user.role,
        tenantId: response.user.tenantId,
        tenantRole: response.user.tenantRole,
        isActive: response.user.status === 'active',
        is_onboarding_finished: response.user.is_onboarding_finished,
        lastLoginAt: response.user.last_login_at,
        createdAt: response.user.created_at || new Date().toISOString(),
        updatedAt: response.user.updated_at || new Date().toISOString(),
      };
      
      // Store token in localStorage for persistence
      setStoredToken(response.access_token);
      
      setState({
        user,
        token: response.access_token,
        isAuthenticated: true,
        isLoading: false,
      });
      
      // Register FCM token for dashboard notifications (playground responses)
      await registerFCMTokenAfterLogin(user.id);

      // Determine the correct post-login destination BEFORE navigating
      try {
        const axios = (await import('axios')).default;
        const userStateResponse = await axios.get(AUTH_ENDPOINTS.USER_STATE, {
          baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
          headers: {
            'Authorization': `Bearer ${response.access_token}`,
            'Content-Type': 'application/json',
          },
        });

        const userState = userStateResponse.data as UserState;

        let destination = '/dashboard';
        switch (userState?.status) {
          case 'needs_tenant':
            destination = '/onboarding/company-setup';
            break;
          case 'has_invitations':
            destination = '/invitations';
            break;
          case 'has_tenants_needs_onboarding':
            // Onboarding paused for now; send to dashboard
            destination = '/dashboard';
            break;
          case 'has_tenants':
            destination = '/dashboard';
            break;
          case 'user_not_found':
          case 'error':
            destination = '/error';
            break;
          default:
            destination = '/dashboard';
        }

        navigate(destination);
      } catch (routingError) {
        // Fallback to dashboard if user state cannot be fetched
        navigate('/dashboard');
      }
    } catch (err) {
      const authError = err as AuthError;
      // Handle new backend error format
      if (authError.response?.data?.detail) {
        setError(authError.response.data.detail);
      } else {
        setError(authError.message || 'Login failed');
      }
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const signup = async (credentials: SignupRequest): Promise<SignupResponse> => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      setError(null);
      
      const response = await apiClient.post<SignupResponse>(AUTH_ENDPOINTS.SIGNUP, credentials);
      
      // If signup is successful and it's a Google signup, we need to get the user info
      // and set the authentication state directly since the user is already authenticated with Firebase
      if (credentials.auth_method === 'google' && response.user_id) {
        try {
          // Get the current user info from the backend to set the auth state
          const userResponse = await apiClient.post<{ user: UserProfile; access_token: string; token_type: string }>('/auth/dashboard/login', {
            auth_method: 'google',
            google_token: credentials.google_token
          });
          
          // Convert UserProfile to User by mapping backend fields to frontend fields
          const user: User = {
            id: userResponse.user._id,
            email: userResponse.user.email,
            name: userResponse.user.display_name,
            role: userResponse.user.role,
            tenantId: userResponse.user.tenantId,
            tenantRole: userResponse.user.tenantRole,
            isActive: userResponse.user.status === 'active',
            is_onboarding_finished: userResponse.user.is_onboarding_finished,
            lastLoginAt: userResponse.user.last_login_at,
            createdAt: userResponse.user.created_at || new Date().toISOString(),
            updatedAt: userResponse.user.updated_at || new Date().toISOString(),
          };
          
          // Store token in localStorage for persistence
          setStoredToken(userResponse.access_token);
          
          setState({
            user,
            token: userResponse.access_token,
            isAuthenticated: true,
            isLoading: false,
          });
          
          navigate('/dashboard');
        } catch (loginError) {
          console.error('Failed to authenticate after Google signup:', loginError);
          // If login fails after signup, just return the signup response
          // User can manually log in later
        }
      }
      
      setState(prev => ({ ...prev, isLoading: false }));
      return response;
    } catch (err) {
      const authError = err as AuthError;
      // Handle new backend error format
      if (authError.response?.data?.detail) {
        setError(authError.response.data.detail);
      } else {
        setError(authError.message || 'Signup failed');
      }
      setState(prev => ({ ...prev, isLoading: false }));
      throw authError;
    }
  };

  const logout = async () => {
    try {
      console.log('🚪 Starting logout process...');
      
      // Step 1: Clean up FCM tokens (optional)
      console.log('🧹 Cleaning up FCM tokens...');
      try {
        await cleanupFCM();
      } catch (fcmError) {
        console.warn('⚠️ FCM cleanup failed, continuing logout:', fcmError);
      }
      
      // Step 2: Clear the refresh state to prevent any ongoing refresh loops
      console.log('🔄 Clearing API refresh state...');
      apiClient.clearRefreshState();
      
      // Step 3: Call backend logout
      console.log('🌐 Calling backend logout...');
      await logoutUser();
      
      console.log('✅ Logout process completed successfully');
    } catch (err) {
      console.error('❌ Logout error:', err);
    } finally {
      console.log('🧹 Clearing local auth state...');
      setState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
      navigate('/login');
    }
  };

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const token = getStoredToken();

      if (!token) {
        setState(prev => ({ ...prev, isLoading: false }));
        return;
      }

      try {
        // Fetch user details from /me endpoint
        const response = await apiClient.get<UserProfile>(AUTH_ENDPOINTS.ME);
        
        // Convert UserProfile to User by mapping backend fields to frontend fields
        const user: User = {
          id: response._id,
          email: response.email,
          name: response.display_name,
          role: response.role,
          tenantId: response.tenantId,
          tenantRole: response.tenantRole,
          isActive: response.status === 'active',
          is_onboarding_finished: response.is_onboarding_finished,
          lastLoginAt: response.last_login_at,
          createdAt: response.created_at || new Date().toISOString(),
          updatedAt: response.updated_at || new Date().toISOString(),
        };
        
        setState({
          user,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (error) {
        console.error('Failed to fetch user details:', error);
        // If /me fails, clear the token and set as unauthenticated
        removeStoredToken();
        setState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    };

    initializeAuth();
  }, []);

  // Load custom claims when user changes
  useEffect(() => {
    const loadCustomClaims = async () => {
      if (!state.user || !state.isAuthenticated) {
        setCustomClaims(null);
        setUserType(null);
        setPlatform(null);
        return;
      }

      try {
        // Get Firebase user from auth state
        const { auth } = await import('../lib/firebase');
        const currentUser = auth.currentUser;

        if (!currentUser) {
          console.log('ℹ️ No Firebase user available for custom claims');
          return;
        }

        // Force token refresh to get latest claims
        await currentUser.getIdToken(true);

        // Get custom claims
        const claims = await getCustomClaims(currentUser);
        const type = getUserType(claims);
        const detectedPlatform = getPlatform(claims);
        
        setCustomClaims(claims);
        setUserType(type);
        setPlatform(detectedPlatform);
        
        console.log('✅ Dashboard custom claims loaded:', {
          userType: type,
          platform: detectedPlatform,
          tenantId: claims?.tenantId,
          tenantSlug: claims?.tenantSlug
        });
      } catch (error) {
        console.error('❌ Error loading custom claims:', error);
      }
    };

    loadCustomClaims();
  }, [state.user, state.isAuthenticated]);

  const value: AuthContextType = {
    ...state,
    customClaims,
    userType,
    platform,
    login,
    signup,
    logout,
    error,
    clearError,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
} 