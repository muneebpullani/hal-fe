export const AI_ENDPOINTS = {
  AGENTS: {
    LIST: (tenantId: string) => `/tenants/${tenantId}/ai/agents`,
    DETAIL: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}`,
    CREATE: (tenantId: string) => `/tenants/${tenantId}/ai/agents`,
    UPDATE: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}`,
    DELETE: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}`,
    ACTIVATE: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/activate`,
    DEACTIVATE: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/deactivate`,
    TRAIN: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/train`,
    TEST: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/test`,
    CONVERSATIONS: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/conversations`,
    STATS: (tenantId: string, agentId: string) => `/tenants/${tenantId}/ai/agents/${agentId}/stats`,
  },
  MODELS: {
    LIST: (tenantId: string) => `/tenants/${tenantId}/ai/models`,
    DETAIL: (tenantId: string, modelId: string) => `/tenants/${tenantId}/ai/models/${modelId}`,
    CREATE: (tenantId: string) => `/tenants/${tenantId}/ai/models`,
    UPDATE: (tenantId: string, modelId: string) => `/tenants/${tenantId}/ai/models/${modelId}`,
    DELETE: (tenantId: string, modelId: string) => `/tenants/${tenantId}/ai/models/${modelId}`,
  },
  PROMPTS: {
    LIST: (tenantId: string) => `/tenants/${tenantId}/ai/prompts`,
    DETAIL: (tenantId: string, promptId: string) => `/tenants/${tenantId}/ai/prompts/${promptId}`,
    CREATE: (tenantId: string) => `/tenants/${tenantId}/ai/prompts`,
    UPDATE: (tenantId: string, promptId: string) => `/tenants/${tenantId}/ai/prompts/${promptId}`,
    DELETE: (tenantId: string, promptId: string) => `/tenants/${tenantId}/ai/prompts/${promptId}`,
  },
  ANALYTICS: {
    USAGE: (tenantId: string) => `/tenants/${tenantId}/ai/analytics/usage`,
    PERFORMANCE: (tenantId: string) => `/tenants/${tenantId}/ai/analytics/performance`,
    COSTS: (tenantId: string) => `/tenants/${tenantId}/ai/analytics/costs`,
  },
} as const;

export type AIEndpoint = 
  | ReturnType<typeof AI_ENDPOINTS.AGENTS.LIST>
  | ReturnType<typeof AI_ENDPOINTS.AGENTS.DETAIL>
  | ReturnType<typeof AI_ENDPOINTS.AGENTS.CREATE>
  | ReturnType<typeof AI_ENDPOINTS.AGENTS.UPDATE>
  | ReturnType<typeof AI_ENDPOINTS.AGENTS.DELETE>
  | ReturnType<typeof AI_ENDPOINTS.AGENTS.ACTIVATE>
  | ReturnType<typeof AI_ENDPOINTS.AGENTS.DEACTIVATE>
  | ReturnType<typeof AI_ENDPOINTS.AGENTS.TRAIN>
  | ReturnType<typeof AI_ENDPOINTS.AGENTS.TEST>
  | ReturnType<typeof AI_ENDPOINTS.AGENTS.CONVERSATIONS>
  | ReturnType<typeof AI_ENDPOINTS.AGENTS.STATS>
  | ReturnType<typeof AI_ENDPOINTS.MODELS.LIST>
  | ReturnType<typeof AI_ENDPOINTS.MODELS.DETAIL>
  | ReturnType<typeof AI_ENDPOINTS.MODELS.CREATE>
  | ReturnType<typeof AI_ENDPOINTS.MODELS.UPDATE>
  | ReturnType<typeof AI_ENDPOINTS.MODELS.DELETE>
  | ReturnType<typeof AI_ENDPOINTS.PROMPTS.LIST>
  | ReturnType<typeof AI_ENDPOINTS.PROMPTS.DETAIL>
  | ReturnType<typeof AI_ENDPOINTS.PROMPTS.CREATE>
  | ReturnType<typeof AI_ENDPOINTS.PROMPTS.UPDATE>
  | ReturnType<typeof AI_ENDPOINTS.PROMPTS.DELETE>
  | ReturnType<typeof AI_ENDPOINTS.ANALYTICS.USAGE>
  | ReturnType<typeof AI_ENDPOINTS.ANALYTICS.PERFORMANCE>
  | ReturnType<typeof AI_ENDPOINTS.ANALYTICS.COSTS>; 