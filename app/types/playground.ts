// Playground Session Types
export interface PlaygroundSession {
  session_id: string;
  user_id: string;
  tenant_id: string;
  selected_agent_id?: string;
  selected_version?: string;
  created_at: number;
  expires_at: number;
}

export interface CreatePlaygroundSessionResponse {
  session_id: string;
  expires_at: number;
  message: string;
}

export interface PlaygroundSessionResponse {
  session: PlaygroundSession;
  message: string;
}

// Playground Configuration Types
export interface SystemPrompts {
  base?: string;
  context?: string;
  guardrails?: string;
}

export interface ToolParameter {
  type: string;
  description: string;
  required?: boolean;
  default?: any;
  enum?: string[];
}

export interface CustomToolSchema {
  name: string;
  description: string;
  parameters: Record<string, ToolParameter>;
}

export interface PlaygroundConfigOverrides {
  system_prompts?: SystemPrompts;
  custom_tool_schemas?: Record<string, CustomToolSchema>;
  toolsets?: string[];
  data_sources?: string[];
}

export interface PlaygroundConfigResponse {
  overrides: PlaygroundConfigOverrides;
  message: string;
}

// Playground Agent Update Types
export interface UpdatePlaygroundAgentRequest {
  agent_id: string;
  version: string;
}

export interface PlaygroundAgentUpdateResponse {
  success: boolean;
  message: string;
}

// Playground Session Management Types
export interface ExtendPlaygroundSessionResponse {
  success: boolean;
  new_expires_at: number;
  message: string;
}

export interface DeletePlaygroundSessionResponse {
  success: boolean;
  message: string;
}

// Web Chat Integration Types
export interface WebChatMessageRequest {
  message: string;
  session_id: string;
  fcm_token?: string; // FCM token for notifications
}

export interface WebChatMessageResponse {
  response: string;
  session_id: string;
  timestamp: number;
}

// Playground Manager State Types
export interface PlaygroundState {
  session: PlaygroundSession | null;
  config: PlaygroundConfigOverrides | null;
  loading: boolean;
  error: string | null;
}

// Playground Hook Return Types
export interface UsePlaygroundReturn {
  session: PlaygroundSession | null;
  config: PlaygroundConfigOverrides | null;
  loading: boolean;
  error: string | null;
  createSession: () => Promise<CreatePlaygroundSessionResponse>;
  updateAgent: (agentId: string, version: string) => Promise<void>;
  setConfig: (overrides: PlaygroundConfigOverrides) => Promise<void>;
  getConfig: () => Promise<PlaygroundConfigOverrides>;
  extendSession: () => Promise<void>;
  deleteSession: () => Promise<void>;
  sendMessage: (message: string, webchatSessionId: string) => Promise<WebChatMessageResponse>;
}
