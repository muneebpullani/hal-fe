export const ANALYTICS_ENDPOINTS = {
  OVERVIEW: (tenantId: string) => `/tenants/${tenantId}/analytics/overview`,
  CHATS: {
    SUMMARY: (tenantId: string) => `/tenants/${tenantId}/analytics/chats/summary`,
    TRENDS: (tenantId: string) => `/tenants/${tenantId}/analytics/chats/trends`,
    PERFORMANCE: (tenantId: string) => `/tenants/${tenantId}/analytics/chats/performance`,
    AGENT_PERFORMANCE: (tenantId: string) => `/tenants/${tenantId}/analytics/chats/agent-performance`,
    PLATFORM_BREAKDOWN: (tenantId: string) => `/tenants/${tenantId}/analytics/chats/platform-breakdown`,
    RESPONSE_TIMES: (tenantId: string) => `/tenants/${tenantId}/analytics/chats/response-times`,
    SATISFACTION: (tenantId: string) => `/tenants/${tenantId}/analytics/chats/satisfaction`,
  },
  PLATFORMS: {
    SUMMARY: (tenantId: string) => `/tenants/${tenantId}/analytics/platforms/summary`,
    USAGE: (tenantId: string) => `/tenants/${tenantId}/analytics/platforms/usage`,
    PERFORMANCE: (tenantId: string) => `/tenants/${tenantId}/analytics/platforms/performance`,
  },
  AI: {
    USAGE: (tenantId: string) => `/tenants/${tenantId}/analytics/ai/usage`,
    PERFORMANCE: (tenantId: string) => `/tenants/${tenantId}/analytics/ai/performance`,
    COSTS: (tenantId: string) => `/tenants/${tenantId}/analytics/ai/costs`,
    AGENT_PERFORMANCE: (tenantId: string) => `/tenants/${tenantId}/analytics/ai/agent-performance`,
  },
  USERS: {
    ACTIVITY: (tenantId: string) => `/tenants/${tenantId}/analytics/users/activity`,
    PERFORMANCE: (tenantId: string) => `/tenants/${tenantId}/analytics/users/performance`,
    WORKLOAD: (tenantId: string) => `/tenants/${tenantId}/analytics/users/workload`,
  },
  EXPORTS: {
    CHATS: (tenantId: string) => `/tenants/${tenantId}/analytics/exports/chats`,
    PERFORMANCE: (tenantId: string) => `/tenants/${tenantId}/analytics/exports/performance`,
    USAGE: (tenantId: string) => `/tenants/${tenantId}/analytics/exports/usage`,
  },
} as const;

export type AnalyticsEndpoint = 
  | ReturnType<typeof ANALYTICS_ENDPOINTS.OVERVIEW>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.CHATS.SUMMARY>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.CHATS.TRENDS>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.CHATS.PERFORMANCE>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.CHATS.AGENT_PERFORMANCE>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.CHATS.PLATFORM_BREAKDOWN>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.CHATS.RESPONSE_TIMES>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.CHATS.SATISFACTION>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.PLATFORMS.SUMMARY>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.PLATFORMS.USAGE>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.PLATFORMS.PERFORMANCE>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.AI.USAGE>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.AI.PERFORMANCE>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.AI.COSTS>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.AI.AGENT_PERFORMANCE>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.USERS.ACTIVITY>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.USERS.PERFORMANCE>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.USERS.WORKLOAD>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.EXPORTS.CHATS>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.EXPORTS.PERFORMANCE>
  | ReturnType<typeof ANALYTICS_ENDPOINTS.EXPORTS.USAGE>; 