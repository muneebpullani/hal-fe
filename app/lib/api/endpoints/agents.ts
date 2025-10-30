export const AGENT_ENDPOINTS = {
  LIST: () => `/agents/`,
  DETAIL: (agentId: string) => `/agents/${agentId}`,
  CREATE: () => `/agents/`,
  UPDATE: (agentId: string) => `/agents/${agentId}`,
  DELETE: (agentId: string) => `/agents/${agentId}`,
  CONFIGURE: (agentId: string) => `/agents/${agentId}/configure`,
  PATCH: (agentId: string) => `/agents/${agentId}`,
  PATCH_VERSION: (agentId: string, version: string) => `/agents/${agentId}/versions/${version}`,
  TOOLS_EXTRAS: () => `/agents/tools/extras`,
  MODELS_PROVIDERS: () => `/agents/models/providers`,
  MODELS: (provider?: string) => provider ? `/agents/models?provider=${provider}` : `/agents/models`,
  MODELS_BY_PROVIDER: (provider: string) => `/agents/models/${provider}`,
} as const;

export type AgentEndpoint = 
  | ReturnType<typeof AGENT_ENDPOINTS.LIST>
  | ReturnType<typeof AGENT_ENDPOINTS.DETAIL>
  | ReturnType<typeof AGENT_ENDPOINTS.CREATE>
  | ReturnType<typeof AGENT_ENDPOINTS.UPDATE>
  | ReturnType<typeof AGENT_ENDPOINTS.DELETE>
  | ReturnType<typeof AGENT_ENDPOINTS.CONFIGURE>
  | ReturnType<typeof AGENT_ENDPOINTS.PATCH>
  | ReturnType<typeof AGENT_ENDPOINTS.PATCH_VERSION>
  | ReturnType<typeof AGENT_ENDPOINTS.TOOLS_EXTRAS>
  | ReturnType<typeof AGENT_ENDPOINTS.MODELS_PROVIDERS>
  | ReturnType<typeof AGENT_ENDPOINTS.MODELS>
  | ReturnType<typeof AGENT_ENDPOINTS.MODELS_BY_PROVIDER>;
