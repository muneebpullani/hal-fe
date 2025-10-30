import type { UserRole } from './roles';

export interface User {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  tenantId?: string;
  tenantRole?: UserRole; // Role within the current tenant
  isActive: boolean;
  is_onboarding_finished?: boolean; // Whether user has completed onboarding
  lastLoginAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Optimized user interface for login responses (excludes timestamps)
export interface UserProfile {
  _id: string; // Backend uses _id
  email: string;
  display_name?: string; // Backend uses display_name
  role: UserRole;
  tenantId?: string;
  tenantRole?: UserRole;
  team_id?: string; // Backend includes team_id
  firebase_uid?: string; // Backend includes firebase_uid
  photo_url?: string; // Backend includes photo_url
  auth_provider?: string; // Backend includes auth_provider
  status?: string; // Backend uses status instead of isActive
  is_onboarding_finished?: boolean; // Whether user has completed onboarding
  last_login_at?: string; // Backend uses last_login_at
  created_at?: string; // Backend uses created_at
  updated_at?: string; // Backend uses updated_at
  preferences?: Record<string, any>; // Backend includes preferences
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: UserProfile; // Use optimized interface for login
  access_token: string;
  token_type: string;
}

export interface AuthState {
  user: User | null; // Keep full User interface for app state
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export class AuthError extends Error {
  constructor(
    message: string, 
    public status?: number,
    public response?: {
      data?: {
        detail?: string;
        message?: string;
      };
      status?: number;
    }
  ) {
    super(message);
    this.name = 'AuthError';
  }
}

export const AUTH_STORAGE_KEY = 'auth_token';

export interface SignupRequest {
  auth_method: 'email' | 'google';
  email?: string;
  password?: string;
  google_token?: string;
  display_name?: string;
  tenant_id?: string;
  tenant_role?: string;
}

export interface SignupResponse {
  message: string;
  user_id: string;
  requires_verification: boolean;
} 