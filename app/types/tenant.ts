import type { UserRole } from './roles';

export interface Tenant {
  tenant_id: string;
  name: string;
  slug: string;
  description?: string;
  base_url?: string;
  region?: string;
  tier: 'free' | 'starter' | 'professional' | 'enterprise';
  status: 'active' | 'inactive' | 'suspended';
  enabled_platforms: string[];
  created_at: number;  // Unix timestamp (int)
  updated_at: number;  // Unix timestamp (int)
  settings?: TenantSettings;
  subscription?: TenantSubscription;
  role?: string; // User's role within this tenant
}

export interface TenantSettings {
  timezone: string;
  language: string;
  notifications: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  branding: {
    primaryColor: string;
    secondaryColor: string;
    companyName: string;
    logo?: string;
  };
  features: {
    aiAgents: boolean;
    analytics: boolean;
    multiPlatform: boolean;
    customIntegrations: boolean;
  };
}

export interface TenantSubscription {
  plan: string;
  status: 'active' | 'inactive' | 'cancelled' | 'past_due';
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
}

export interface TenantMember {
  user_id: string;
  tenant_id: string;
  role: UserRole;
  status: 'active' | 'pending' | 'inactive';
  joined_at: string;
  invited_at?: string;
  invited_by?: string;
}

export interface CreateTenantRequest {
  name: string;                    // Required: Human-readable tenant name
  slug: string;                   // Required: URL-friendly identifier
  base_url?: string;              // Optional: Base URL
  tier?: 'basic' | 'professional' | 'enterprise'; // Optional: "basic", "professional", "enterprise"
  country?: string;               // Optional: ISO 3166-1 alpha-2 country code (e.g., "US", "GB", "IN")
  description?: string;           // Optional: Description
  billing?: Record<string, any>;  // Optional: Billing configuration
  limits?: Record<string, any>;   // Optional: Usage limits
}

export interface CreateTenantResponse {
  tenant_id: string;
  name: string;
  slug: string;
  is_active: boolean;
  tier: 'basic' | 'professional' | 'enterprise';
  status: 'active' | 'inactive' | 'suspended';
  country?: string;
  description?: string;
  billing: Record<string, any>;
  limits: Record<string, any>;
  enabled_platforms: string[];
  created_at: number;  // Unix timestamp (int)
  updated_at: number;  // Unix timestamp (int)
}

export interface SlugAvailabilityResponse {
  available: boolean;
  suggestions?: string[];
  reason?: string;
}

export interface UserState {
  status: 'has_tenants' | 'needs_tenant' | 'has_invitations' | 'has_tenants_needs_onboarding' | 'user_not_found' | 'error';
  user_id: string;
  active_tenant_count: number;
  pending_invitations: number;
  onboarding_step: string | null;
  onboarding_completed: boolean;
  current_tenant: {
    id: string;
    name: string;
    role: string;
    slug: string;
  } | null;
  available_tenants: {
    id: string;
    name: string;
    role: string;
    slug: string;
  }[];
  invitations: any[]; // Define proper type if needed
  tenant_onboarding: {
    tenant_id: string;
    is_complete: boolean;
    current_step: string | null;
    completed_steps: string[];
    required_steps: string[];
    progress_score: number;
    next_step: string | null;
  } | null;
  permissions?: string[]; // Backend permissions array (can include "*" for wildcard)
  journey_info?: any; // Define proper type if needed
  routing_recommendations?: any; // Define proper type if needed
  error: string | null;
}

export interface TenantInvitation {
  invitation_id: string;
  tenant_id: string;
  tenant_name: string;
  invited_by: string;
  invited_by_name: string;
  role: UserRole;
  status: 'pending' | 'accepted' | 'declined' | 'expired';
  expires_at: string;
  created_at: string;
}

export interface TenantValidationError {
  field: string;
  message: string;
  code: string;
}

export interface TenantCreationError {
  message: string;
  errors?: TenantValidationError[];
  code?: string;
}