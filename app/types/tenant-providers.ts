/**
 * Tenant Provider TypeScript Types
 * 
 * Type definitions for tenant model provider management:
 * - Request/response interfaces for API calls
 * - Provider configuration types
 * - Status and validation types
 * - Model information types
 */

// =============================================================================
// Base Types
// =============================================================================

export type ModelProvider = 
  | 'openai'
  | 'anthropic'
  | 'azure_openai'
  | 'google'
  | 'groq'
  | 'ollama';

export type ProviderStatus = 'active' | 'degraded' | 'down' | 'unknown';

export type ModelCapability = 
  | 'text_generation'
  | 'text_completion'
  | 'chat'
  | 'embeddings'
  | 'image_generation'
  | 'code_generation'
  | 'function_calling';

// =============================================================================
// Provider Configuration Types
// =============================================================================

export interface TenantProviderBase {
  provider: ModelProvider;
  endpoint_url?: string;
  enabled_models: string[];
  default_model?: string;
  is_default_provider?: boolean;
  additional_config?: Record<string, any>;
}

export interface CreateTenantProviderRequest extends TenantProviderBase {
  api_key: string;
}

export interface UpdateTenantProviderRequest extends Partial<TenantProviderBase> {
  api_key?: string;
}

export interface TenantProviderResponse extends TenantProviderBase {
  tenant_id: string;
  created_at: string;
  updated_at: string;
}

// =============================================================================
// Testing & Validation Types
// =============================================================================

export interface TestProviderRequest {
  api_key: string;
  endpoint_url?: string;
}

export interface TestProviderResponse {
  success: boolean;
  message: string;
  provider: string;
  models_available?: string[];
  error_details?: string;
}

export interface ProviderStatusResponse {
  provider: string;
  status: ProviderStatus;
  last_check?: string;
  error_message?: string;
  models_enabled: string[];
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

// =============================================================================
// Model Management Types
// =============================================================================

export interface UpdateModelsRequest {
  enabled_models: string[];
  default_model?: string;
}

export interface ModelProviderResponse {
  value: string;
  label: string;
  description?: string;
  model_count: number;
  is_active: boolean;
}

export interface ModelInfoResponse {
  provider: string;
  model_id: string;
  display_name: string;
  description?: string;
  capabilities: ModelCapability[];
  context_window?: number;
  max_output_tokens?: number;
  cost_per_input_token?: number;
  cost_per_output_token?: number;
  is_active: boolean;
}

// =============================================================================
// UI State Types
// =============================================================================

export interface ProviderFormData {
  provider: ModelProvider;
  api_key: string;
  endpoint_url?: string;
  enabled_models: string[];
  default_model?: string;
  is_default_provider: boolean;
  additional_config?: Record<string, any>;
}

export interface ProviderTestState {
  isTesting: boolean;
  testResult?: TestProviderResponse;
  error?: string;
}

export interface ProviderStatusState {
  status: ProviderStatus;
  lastChecked?: Date;
  isLoading: boolean;
  error?: string;
}

// =============================================================================
// Error Types
// =============================================================================

export interface ProviderError {
  code: string;
  message: string;
  details?: Record<string, any>;
  timestamp: Date;
}

export interface ValidationError {
  field: string;
  message: string;
  code?: string;
}

// =============================================================================
// Utility Types
// =============================================================================

export interface ProviderWithStatus extends TenantProviderResponse {
  status?: ProviderStatusResponse;
}

export interface ProviderUsageStats {
  provider: ModelProvider;
  total_requests: number;
  successful_requests: number;
  failed_requests: number;
  average_response_time: number;
  last_used?: Date;
}

export interface ProviderHealthCheck {
  provider: ModelProvider;
  is_healthy: boolean;
  response_time?: number;
  error_message?: string;
  checked_at: Date;
}

// =============================================================================
// API Response Types
// =============================================================================

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  has_more: boolean;
}

export interface ApiErrorResponse {
  error: string;
  message: string;
  details?: Record<string, any>;
  timestamp: string;
}

// =============================================================================
// Configuration Types
// =============================================================================

export interface ProviderConfig {
  provider: ModelProvider;
  display_name: string;
  description: string;
  icon?: string;
  color?: string;
  supported_features: string[];
  default_models: string[];
  requires_endpoint: boolean;
  endpoint_examples?: string[];
  api_key_format?: string;
  documentation_url?: string;
}

export interface TenantProviderSettings {
  max_providers_per_tenant: number;
  allowed_providers: ModelProvider[];
  require_api_key_validation: boolean;
  enable_usage_tracking: boolean;
  enable_health_monitoring: boolean;
  health_check_interval: number; // in minutes
}

// =============================================================================
// Event Types
// =============================================================================

export interface ProviderEvent {
  type: 'created' | 'updated' | 'deleted' | 'tested' | 'status_changed';
  provider: ModelProvider;
  tenant_id: string;
  timestamp: Date;
  data?: Record<string, any>;
}

export interface ProviderStatusChangeEvent extends ProviderEvent {
  type: 'status_changed';
  data: {
    old_status: ProviderStatus;
    new_status: ProviderStatus;
    reason?: string;
  };
}

// =============================================================================
// Export all types
// =============================================================================

// All types are already exported above, no need for duplicate exports
