import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../lib/api/client';
import { AGENT_ENDPOINTS } from '../../lib/api/endpoints/agents';

// Types based on the API response
export interface AgentApiResponse {
  agent_id: string;
  created_at: number;
  default_version: string;
  defaults: {
    web_chat: {
      default: string;
    };
  };
  description: string;
  engine: string;
  labels: string[];
  name: string;
  status: string;
  updated_at: number;
  version: {
    version: string;
    agent_id: string;
    created_by: string;
    published_at: number;
    status: string;
    system_prompts: {
      base: string;
      guardrails: string;
      postfix: string;
    };
    model_configuration: {
      provider: string;
      model_id: string;
    };
    updated_at: number;
    data_sources: Array<{
      id: string;
      name: string;
      type: string;
      status: string;
      tools_available: number;
    }>;
    tools: Array<{
      id: string;
      enabled: boolean;
      tools: any[];
      tool_overrides: any;
    }>;
    toolsets: any[]; // Keep for backward compatibility
  };
}

export interface CreateAgentRequest {
  name: string;
  engine: 'local' | 'external';
  description: string;
  labels: string[];
  model_configuration?: {
    provider: string;
    model_id: string;
  };
  system_prompts?: {
    base: string;
  };
  tools?: Array<{ id: string; mode: string }>;
  endpoint?: string;
  vendor?: string;
  region?: string;
}

export interface UpdateAgentRequest {
  name?: string;
  description?: string;
  labels?: string[];
  model_configuration?: {
    provider: string;
    model_id: string;
  };
  system_prompts?: {
    base: string;
    guardrails: string;
    postfix: string;
  };
  tools?: Array<{ id: string; mode: string }>;
  data_sources?: string[];
}

export interface AgentVersionPatchRequest {
  system_prompts?: {
    prefix?: string;
    postfix?: string;
  };
  prompt_variables?: Record<string, string[]>;
  context?: Record<string, any>;
  limits?: {
    max_tokens?: number;
    max_conversation_turns?: number;
  };
  observability?: {
    logging_enabled?: boolean;
    metrics_enabled?: boolean;
  };
  model_configuration?: {
    provider?: string;
    model_id?: string;
    temperature?: number;
  };
  data_sources?: Array<{
    id: string;
    enabled: boolean;
    query_configs?: string[];
  }>;
  toolsets?: Array<{
    id: string;
    enabled: boolean;
    tools: string[];
    tool_overrides?: Record<string, any>;
  }>;
  handoff_config?: {
    enabled?: boolean;
    auto_handoff_enabled?: boolean;
    confidence_threshold?: number;
    allowed_modes?: string[];
    default_mode?: string;
    default_urgency?: string;
  };
}

export interface AgentVersionPatchResponse {
  message: string;
  invalidated_cache_entries: number;
  updated_fields: string[];
}

// Tools API response types
export interface ToolParameter {
  type: string;
  description: string;
  default?: any;
}

export interface Tool {
  id: string;
  name: string;
  description: string;
  labels: string[];
  parameters: Record<string, ToolParameter>;
  return_type: string;
  examples: string[];
  requires_context: boolean;
  mode: string;
}

export interface ToolGroup {
  id: string;
  name: string;
  description: string;
  category: string;
  labels: string[];
  tool_count: number;
  requires_context: boolean;
  mode: string;
  tools: Tool[];
}

// Query keys
export const agentKeys = {
  all: ['agents'] as const,
  lists: () => [...agentKeys.all, 'list'] as const,
  list: (filters: Record<string, any>) => [...agentKeys.lists(), { filters }] as const,
  details: () => [...agentKeys.all, 'detail'] as const,
  detail: (id: string) => [...agentKeys.details(), id] as const,
  tools: () => [...agentKeys.all, 'tools'] as const,
  toolsExtras: () => [...agentKeys.tools(), 'extras'] as const,
};

// Hooks
export function useAgents() {
  return useQuery({
    queryKey: agentKeys.lists(),
    queryFn: async () => {
      return await apiClient.get<AgentApiResponse[]>(AGENT_ENDPOINTS.LIST());
    },
    staleTime: 30000, // Consider data fresh for 30 seconds
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnMount: false, // Don't always refetch on mount
    retry: 2, // Retry failed requests up to 2 times
  });
}

export function useAgent(agentId: string) {
  return useQuery({
    queryKey: agentKeys.detail(agentId),
    queryFn: async () => {
      return await apiClient.get<AgentApiResponse>(AGENT_ENDPOINTS.DETAIL(agentId));
    },
    enabled: !!agentId,
  });
}

export function useCreateAgent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (data: CreateAgentRequest) => {
      return await apiClient.post<AgentApiResponse>(AGENT_ENDPOINTS.CREATE(), data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: agentKeys.lists() });
    },
  });
}

export function useUpdateAgent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ agentId, data }: { agentId: string; data: UpdateAgentRequest }) => {
      return await apiClient.put<AgentApiResponse>(AGENT_ENDPOINTS.UPDATE(agentId), data);
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: agentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: agentKeys.detail(data.agent_id) });
    },
  });
}

export function useDeleteAgent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (agentId: string) => {
      return await apiClient.delete(AGENT_ENDPOINTS.DELETE(agentId));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: agentKeys.lists() });
    },
  });
}

export function usePatchAgent() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      agentId, 
      data 
    }: { 
      agentId: string; 
      data: AgentVersionPatchRequest 
    }) => {
      return await apiClient.patch<AgentVersionPatchResponse>(
        AGENT_ENDPOINTS.PATCH(agentId), 
        data
      );
    },
    onSuccess: (data, variables) => {
      // Invalidate all agent-related queries
      queryClient.invalidateQueries({ queryKey: agentKeys.all });
      queryClient.invalidateQueries({ queryKey: agentKeys.lists() });
      queryClient.invalidateQueries({ queryKey: agentKeys.detail(variables.agentId) });
      
      // Force refetch the agents list immediately
      queryClient.refetchQueries({ queryKey: agentKeys.lists() });
      queryClient.refetchQueries({ queryKey: agentKeys.detail(variables.agentId) });
    },
  });
}

export function usePatchAgentVersion() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ 
      agentId, 
      version, 
      data 
    }: { 
      agentId: string; 
      version: string; 
      data: AgentVersionPatchRequest 
    }) => {
      return await apiClient.patch<AgentVersionPatchResponse>(
        AGENT_ENDPOINTS.PATCH_VERSION(agentId, version), 
        data
      );
    },
    onSuccess: (data, variables) => {
      // Invalidate agent details to refresh the data
      queryClient.invalidateQueries({ queryKey: agentKeys.detail(variables.agentId) });
      queryClient.invalidateQueries({ queryKey: agentKeys.lists() });
    },
  });
}

export function useToolsExtras() {
  return useQuery({
    queryKey: agentKeys.toolsExtras(),
    queryFn: async () => {
      return await apiClient.get<ToolGroup[]>(AGENT_ENDPOINTS.TOOLS_EXTRAS());
    },
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Model-related types
export interface ModelProvider {
  value: string;
  label: string;
  description: string;
  model_count: number;
  is_active: boolean;
}

export interface ModelInfo {
  provider: string;
  model_id: string;
  display_name: string;
  description: string;
  capabilities: string[];
  context_window: number | null;
  max_output_tokens: number | null;
  cost_per_input_token: number | null;
  cost_per_output_token: number | null;
  is_active: boolean;
}

// Model-related query keys
export const modelKeys = {
  all: ['models'] as const,
  providers: () => [...modelKeys.all, 'providers'] as const,
  list: (provider?: string) => [...modelKeys.all, 'list', { provider }] as const,
  byProvider: (provider: string) => [...modelKeys.all, 'provider', provider] as const,
};

// Model-related hooks
export function useModelProviders() {
  return useQuery({
    queryKey: modelKeys.providers(),
    queryFn: async () => {
      return await apiClient.get<ModelProvider[]>(AGENT_ENDPOINTS.MODELS_PROVIDERS());
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - providers don't change often
  });
}

export function useAvailableModels(provider?: string) {
  return useQuery({
    queryKey: modelKeys.list(provider),
    queryFn: async () => {
      return await apiClient.get<ModelInfo[]>(AGENT_ENDPOINTS.MODELS(provider));
    },
    staleTime: 10 * 60 * 1000, // 10 minutes - models don't change often
  });
}

export function useModelsByProvider(provider: string) {
  return useQuery({
    queryKey: modelKeys.byProvider(provider),
    queryFn: async () => {
      return await apiClient.get<ModelInfo[]>(AGENT_ENDPOINTS.MODELS_BY_PROVIDER(provider));
    },
    enabled: !!provider,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}
