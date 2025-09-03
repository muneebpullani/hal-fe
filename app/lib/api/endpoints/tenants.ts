export const TENANT_ENDPOINTS = {
  // LIST: () => '/tenants', // Not needed - tenant data comes from /auth/me/state
  CREATE: () => '/tenant/',
  GET: (tenantId: string) => `/tenants/${tenantId}`,
  UPDATE: (tenantId: string) => `/tenants/${tenantId}`,
  DELETE: (tenantId: string) => `/tenants/${tenantId}`,
  CHECK_SLUG: (slug: string) => `/tenant/check-slug/${slug}`,
  MEMBERS: (tenantId: string) => `/tenants/${tenantId}/members`,
  INVITE_MEMBER: (tenantId: string) => `/tenants/${tenantId}/members/invite`,
  ACCEPT_INVITATION: (invitationId: string) => `/tenants/invitations/${invitationId}/accept`,
  DECLINE_INVITATION: (invitationId: string) => `/tenants/invitations/${invitationId}/decline`,
  SETTINGS: (tenantId: string) => `/tenants/${tenantId}/settings`,
  SUBSCRIPTION: (tenantId: string) => `/tenants/${tenantId}/subscription`,
} as const;

export type TenantEndpoint = typeof TENANT_ENDPOINTS[keyof typeof TENANT_ENDPOINTS];