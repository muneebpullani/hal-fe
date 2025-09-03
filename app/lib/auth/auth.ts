import type { User, LoginCredentials, AuthResponse, AuthState } from '../../types/auth';
import { AuthError, AUTH_STORAGE_KEY } from '../../types/auth';
import { config } from '../config/env';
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
  const response = await fetch(`${config.api.baseUrl}${AUTH_ENDPOINTS.LOGIN}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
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
  removeStoredToken();
  // You can add a logout API call here if needed
  // await fetch('/logout', { method: 'POST' });
}

export async function getCurrentUser(token: string): Promise<User> {
  const response = await fetch(`${config.api.baseUrl}/me`, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    throw new AuthError('Failed to get user data', response.status);
  }

  return response.json();
}

// Re-export types for backward compatibility
export type { User, LoginCredentials, AuthResponse, AuthState, AuthError } from '../../types/auth'; 