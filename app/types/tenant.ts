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
  created_at: string;
  updated_at: string;
  settings?: TenantSettings;
  subscription?: TenantSubscription;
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
  name: string;
  slug: string;
  description?: string;
  base_url?: string;
  region?: string;
}

export interface CreateTenantResponse {
  tenant: Tenant;
  membership: TenantMember;
}

export interface SlugAvailabilityResponse {
  available: boolean;
  suggestions?: string[];
  reason?: string;
}

export interface UserState {
  status: 'has_tenants' | 'has_invitations' | 'needs_tenant' | 'needs_onboarding';
  active_tenant_count: number;
  pending_invitations: number;
  onboarding_completed: boolean;
  onboarding_step: string | null;
  current_tenant?: Tenant;
  available_tenants: Tenant[];
  invitations: TenantInvitation[];
  user_id: string;
  error?: string | null;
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