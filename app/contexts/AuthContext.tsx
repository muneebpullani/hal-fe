import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import type { AuthState, User, UserProfile, LoginCredentials, AuthError, SignupRequest, SignupResponse } from '../types/auth';
import { loginUser, logoutUser, getStoredToken, removeStoredToken, setStoredToken } from '../lib/auth/auth';
import { apiClient } from '../lib/api/client';
import { AUTH_ENDPOINTS } from '../lib/api/endpoints/auth';
import { signInWithGoogle as firebaseSignInWithGoogle } from '../lib/firebase';

interface AuthContextType extends AuthState {
  login: (credentials: LoginCredentials | { auth_method: 'google'; google_token: string }) => Promise<void>;
  signup: (credentials: SignupRequest) => Promise<SignupResponse>;
  logout: () => Promise<void>;
  clearError: () => void;

  error: string | null;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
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
  const navigate = useNavigate();

  const clearError = () => setError(null);





  const login = async (credentials: LoginCredentials | { auth_method: 'google'; google_token: string }) => {
    try {
      setState(prev => ({ ...prev, isLoading: true }));
      setError(null);
      
      let response;
      
      if ('auth_method' in credentials && credentials.auth_method === 'google') {
        // Google authentication
        const apiResponse = await apiClient.post<{ user: UserProfile; access_token: string; token_type: string }>('/auth/login', credentials);
        response = {
          user: apiResponse.data.user,
          access_token: apiResponse.data.access_token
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
      
      console.log('✅ Login successful, token stored and user authenticated');
      navigate('/dashboard');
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
      if (credentials.auth_method === 'google' && response.data.user_id) {
        try {
          // Get the current user info from the backend to set the auth state
          const userResponse = await apiClient.post<{ user: UserProfile; access_token: string; token_type: string }>('/auth/login', {
            auth_method: 'google',
            google_token: credentials.google_token
          });
          
          // Convert UserProfile to User by mapping backend fields to frontend fields
          const user: User = {
            id: userResponse.data.user._id,
            email: userResponse.data.user.email,
            name: userResponse.data.user.display_name,
            role: userResponse.data.user.role,
            tenantId: userResponse.data.user.tenantId,
            tenantRole: userResponse.data.user.tenantRole,
            isActive: userResponse.data.user.status === 'active',
            lastLoginAt: userResponse.data.user.last_login_at,
            createdAt: userResponse.data.user.created_at || new Date().toISOString(),
            updatedAt: userResponse.data.user.updated_at || new Date().toISOString(),
          };
          
          // Store token in localStorage for persistence
          setStoredToken(userResponse.data.access_token);
          
          setState({
            user,
            token: userResponse.data.access_token,
            isAuthenticated: true,
            isLoading: false,
          });
          
          console.log('✅ Google signup successful, token stored and user authenticated');
          navigate('/dashboard');
        } catch (loginError) {
          console.error('Failed to authenticate after Google signup:', loginError);
          // If login fails after signup, just return the signup response
          // User can manually log in later
        }
      }
      
      setState(prev => ({ ...prev, isLoading: false }));
      return response.data;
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
    console.log('🚪 Logging out user...');
    try {
      await logoutUser();
      console.log('✅ Logout successful');
    } catch (err) {
      console.error('❌ Logout error:', err);
    } finally {
      setState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
      console.log('🧹 Auth state cleared, redirecting to login');
      navigate('/login');
    }
  };

  // Initialize auth state on mount
  useEffect(() => {
    const initializeAuth = async () => {
      console.log('🔄 Initializing authentication...');
      const token = getStoredToken();

      if (!token) {
        console.log('❌ No stored token found, user not authenticated');
        setState(prev => ({ ...prev, isLoading: false }));
        return;
      }

      console.log('🔑 Found stored token, fetching user details...');
      try {
        // Fetch user details from /me endpoint
        const response = await apiClient.get<User>(AUTH_ENDPOINTS.ME);
        console.log('✅ User details fetched successfully:', response.data);
        setState({
          user: response.data,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      } catch (error) {
        console.error('❌ Failed to fetch user details:', error);
        // If /me fails, still set authenticated but without user details
        setState({
          user: null,
          token,
          isAuthenticated: true,
          isLoading: false,
        });
      }
    };

    initializeAuth();
  }, []);

  // Debug effect to track authentication state changes
  useEffect(() => {
    console.log('🔍 Auth state changed:', {
      isAuthenticated: state.isAuthenticated,
      isLoading: state.isLoading,
      hasUser: !!state.user,
      hasToken: !!state.token,
      userEmail: state.user?.email
    });
  }, [state.isAuthenticated, state.isLoading, state.user, state.token]);

  const value: AuthContextType = {
    ...state,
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