import type { User, LoginCredentials, AuthResponse, AuthState } from '../../types/auth';
import { AuthError, AUTH_STORAGE_KEY } from '../../types/auth';
import { env } from '../config/env';
import { AUTH_ENDPOINTS } from '../api/endpoints/auth';

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(AUTH_STORAGE_KEY);
}

export function setStoredToken(token: string): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(AUTH_STORAGE_KEY, token);
}

export function removeStoredToken(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(AUTH_STORAGE_KEY);
}

export async function loginUser(credentials: LoginCredentials): Promise<AuthResponse> {
  const response = await fetch(`${env.apiBaseUrl}${AUTH_ENDPOINTS.LOGIN}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    credentials: 'include', // Include cookies to receive refresh token
    body: JSON.stringify(credentials),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new AuthError(
      errorData.message || 'Login failed',
      response.status
    );
  }

  const data: AuthResponse = await response.json();
  setStoredToken(data.access_token);
  return data;
}

export async function logoutUser(): Promise<void> {
  // Call logout endpoint to clear refresh token cookie
  try {
    await fetch(`${env.apiBaseUrl}/auth/dashboard/logout`, {
      method: 'POST',
      credentials: 'include', // Include cookies to clear refresh token
    });
  } catch (error) {
    console.warn('Logout API call failed:', error);
    // Continue with local cleanup even if API call fails
  }
  
  removeStoredToken();
  
  // Clear all user-specific localStorage data to prevent cross-user contamination
  if (typeof window !== 'undefined') {
    // Get all localStorage keys
    const keys = Object.keys(localStorage);
    
    // Remove all keys that start with user-specific prefixes
    keys.forEach(key => {
      if (key.startsWith('current_tenant_id_') || 
          key.startsWith('fcmToken') ||
          key.startsWith('chatbox_session_id') ||
          key.startsWith('user_')) {
        localStorage.removeItem(key);
      }
    });
    
    // Also clear any old global tenant storage
    localStorage.removeItem('current_tenant_id');
  }
}

export async function getCurrentUser(token: string): Promise<User> {
  const response = await fetch(`${env.apiBaseUrl}/me`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
    credentials: 'include', // Include cookies for consistency
  });

  if (!response.ok) {
    throw new AuthError('Failed to get user data', response.status);
  }

  return response.json();
}

// Re-export types for backward compatibility
export type { User, LoginCredentials, AuthResponse, AuthState, AuthError } from '../../types/auth'; 