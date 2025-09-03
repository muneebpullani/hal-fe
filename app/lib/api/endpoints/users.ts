export const USER_ENDPOINTS = {
  LIST: (tenantId: string) => `/tenants/${tenantId}/users`,
  DETAIL: (tenantId: string, userId: string) => `/tenants/${tenantId}/users/${userId}`,
  CREATE: (tenantId: string) => `/tenants/${tenantId}/users`,
  UPDATE: (tenantId: string, userId: string) => `/tenants/${tenantId}/users/${userId}`,
  DELETE: (tenantId: string, userId: string) => `/tenants/${tenantId}/users/${userId}`,
  INVITE: (tenantId: string) => `/tenants/${tenantId}/users/invite`,
  ACCEPT_INVITE: (tenantId: string, inviteId: string) => `/tenants/${tenantId}/users/invites/${inviteId}/accept`,
  DECLINE_INVITE: (tenantId: string, inviteId: string) => `/tenants/${tenantId}/users/invites/${inviteId}/decline`,
  ROLES: (tenantId: string, userId: string) => `/tenants/${tenantId}/users/${userId}/roles`,
  UPDATE_ROLE: (tenantId: string, userId: string) => `/tenants/${tenantId}/users/${userId}/roles`,
  ACTIVATE: (tenantId: string, userId: string) => `/tenants/${tenantId}/users/${userId}/activate`,
  DEACTIVATE: (tenantId: string, userId: string) => `/tenants/${tenantId}/users/${userId}/deactivate`,
  RESET_PASSWORD: (tenantId: string, userId: string) => `/tenants/${tenantId}/users/${userId}/reset-password`,
  SESSIONS: (tenantId: string, userId: string) => `/tenants/${tenantId}/users/${userId}/sessions`,
  REVOKE_SESSION: (tenantId: string, userId: string, sessionId: string) => `/tenants/${tenantId}/users/${userId}/sessions/${sessionId}`,
  STATS: (tenantId: string, userId: string) => `/tenants/${tenantId}/users/${userId}/stats`,
} as const;

export type UserEndpoint = 
  | ReturnType<typeof USER_ENDPOINTS.LIST>
  | ReturnType<typeof USER_ENDPOINTS.DETAIL>
  | ReturnType<typeof USER_ENDPOINTS.CREATE>
  | ReturnType<typeof USER_ENDPOINTS.UPDATE>
  | ReturnType<typeof USER_ENDPOINTS.DELETE>
  | ReturnType<typeof USER_ENDPOINTS.INVITE>
  | ReturnType<typeof USER_ENDPOINTS.ACCEPT_INVITE>
  | ReturnType<typeof USER_ENDPOINTS.DECLINE_INVITE>
  | ReturnType<typeof USER_ENDPOINTS.ROLES>
  | ReturnType<typeof USER_ENDPOINTS.UPDATE_ROLE>
  | ReturnType<typeof USER_ENDPOINTS.ACTIVATE>
  | ReturnType<typeof USER_ENDPOINTS.DEACTIVATE>
  | ReturnType<typeof USER_ENDPOINTS.RESET_PASSWORD>
  | ReturnType<typeof USER_ENDPOINTS.SESSIONS>
  | ReturnType<typeof USER_ENDPOINTS.REVOKE_SESSION>
  | ReturnType<typeof USER_ENDPOINTS.STATS>; 