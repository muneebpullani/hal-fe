/**
 * Platform Management Types
 * 
 * This module defines TypeScript interfaces for platform management operations
 * including platform information, configuration, and API responses.
 */

export type PlatformType = 'web_chat' | 'whatsapp' | 'instagram' | 'messenger';

export type PlatformStatus = 'connected' | 'disconnected' | 'error' | 'connecting';

export type PlatformHealth = 'healthy' | 'degraded' | 'error' | 'unknown';

export interface PlatformStats {
  active_chats: number;
  total_messages: number;
  response_time_avg?: number;
  last_activity?: string;
  error_count: number;
}

export interface PlatformInfo {
  id: string;
  name: string;
  type: PlatformType;
  status: PlatformStatus;
  enabled: boolean;
  health: PlatformHealth;
  config: Record<string, any>;
  agent_id?: string;
  last_connected?: string;
  stats?: PlatformStats;
  error_message?: string;
}

export interface PlatformConnectionRequest {
  config: Record<string, any>;
  agent_id?: string;
  enabled?: boolean;
}

export interface PlatformSettingsUpdate {
  config?: Record<string, any>;
  agent_id?: string;
  enabled?: boolean;
}

export interface PlatformStatusResponse {
  platform_id: string;
  status: PlatformStatus;
  health: PlatformHealth;
  connected: boolean;
  last_check: string;
  error_message?: string;
  config_valid: boolean;
  agent_assigned: boolean;
  agent_id?: string;
}

export interface PlatformListResponse {
  platforms: PlatformInfo[];
  total: number;
  enabled_count: number;
  connected_count: number;
}

export interface PlatformConnectionResponse {
  success: boolean;
  platform_id: string;
  status: PlatformStatus;
  message: string;
  config?: Record<string, any>;
  next_steps?: string[];
}

export interface PlatformDisconnectionResponse {
  success: boolean;
  platform_id: string;
  message: string;
  cleanup_performed: boolean;
}

// Platform-specific configuration interfaces
export interface WebChatConnectionConfig {
  domain?: string;
  branding?: Record<string, any>;
  settings?: Record<string, any>;
}

export interface WhatsAppConnectionConfig {
  access_token: string;
  webhook_secret?: string;
  waba_id?: string;
  phone_number_id?: string;
  display_name?: string;
}

export interface InstagramConnectionConfig {
  access_token: string;
  page_id: string;
  app_id?: string;
  webhook_secret?: string;
}

export interface MessengerConnectionConfig {
  access_token: string;
  page_id: string;
  app_id?: string;
  webhook_secret?: string;
}

// Union type for platform-specific configs
export type PlatformConnectionConfig = 
  | WebChatConnectionConfig 
  | WhatsAppConnectionConfig 
  | InstagramConnectionConfig 
  | MessengerConnectionConfig;

// Platform display information
export const PLATFORM_DISPLAY_INFO = {
  web_chat: {
    name: 'Web Chat',
    description: 'Embed chat widget on your website',
    icon: 'Globe',
    color: 'blue',
    features: ['Real-time chat', 'Custom branding', 'Domain whitelist', 'Business hours']
  },
  whatsapp: {
    name: 'WhatsApp',
    description: 'Connect via WhatsApp Business API',
    icon: 'MessageSquare',
    color: 'green',
    features: ['Business API', 'Media sharing', 'Templates', 'Webhook integration']
  },
  instagram: {
    name: 'Instagram',
    description: 'Respond to Instagram messages',
    icon: 'Instagram',
    color: 'pink',
    features: ['Direct messages', 'Story interactions', 'OAuth integration', 'Media support']
  },
  messenger: {
    name: 'Messenger',
    description: 'Handle Facebook Messenger',
    icon: 'Facebook',
    color: 'blue',
    features: ['Page integration', 'Automated responses', 'Rich media', 'Webhook support']
  }
} as const;

// Platform connection requirements
export const PLATFORM_REQUIREMENTS = {
  web_chat: {
    required: [],
    optional: ['domain', 'branding', 'settings'],
    setup_steps: [
      'Configure widget appearance',
      'Add website domain to whitelist',
      'Copy embed code to website',
      'Test chat functionality'
    ]
  },
  whatsapp: {
    required: ['access_token'],
    optional: ['webhook_secret', 'waba_id', 'phone_number_id', 'display_name'],
    setup_steps: [
      'Get WhatsApp Business API credentials',
      'Configure webhook endpoints',
      'Verify phone number',
      'Test message sending'
    ]
  },
  instagram: {
    required: ['access_token', 'page_id'],
    optional: ['app_id', 'webhook_secret'],
    setup_steps: [
      'Create Instagram Business account',
      'Get access token via OAuth',
      'Configure webhook endpoints',
      'Test direct messaging'
    ]
  },
  messenger: {
    required: ['access_token', 'page_id'],
    optional: ['app_id', 'webhook_secret'],
    setup_steps: [
      'Create Facebook Page',
      'Get access token via OAuth',
      'Configure webhook endpoints',
      'Test Messenger functionality'
    ]
  }
} as const;




