/**
 * FCM Payload Type Definitions
 * 
 * Structured, typed payloads for all FCM events
 */

// ============================================
// BASE PAYLOADS
// ============================================

export interface BaseFCMPayload {
  timestamp: string;
  platform: 'webchat' | 'playground' | 'monitor';
  userId?: string;
  tenantId?: string;
}

// ============================================
// WEBCHAT PAYLOADS
// ============================================

export interface WebchatMessagePayload extends BaseFCMPayload {
  platform: 'webchat';
  chatId: string;
  sessionId: string;
  channelType: 'webchat' | 'whatsapp' | 'instagram' | 'messenger';
  message: {
    id: string;
    text: string;
    type: 'text' | 'image' | 'file' | 'audio' | 'video';
    mediaUrl?: string;
    metadata?: Record<string, any>;
  };
  sender: {
    id: string;
    name: string;
    avatar?: string;
    type: 'customer' | 'agent' | 'bot';
  };
}

export interface WebchatTypingPayload extends BaseFCMPayload {
  platform: 'webchat';
  chatId: string;
  sessionId: string;
  isTyping: boolean;
  userId: string;
  userName: string;
}

export interface WebchatSessionPayload extends BaseFCMPayload {
  platform: 'webchat';
  chatId: string;
  sessionId: string;
  channelType: 'webchat' | 'whatsapp' | 'instagram' | 'messenger';
  action: 'started' | 'ended' | 'transferred';
  metadata?: {
    fromAgent?: string;
    toAgent?: string;
    reason?: string;
  };
}

export interface WebchatHandoffPayload extends BaseFCMPayload {
  platform: 'webchat';
  chatId: string;
  sessionId: string;
  action: 'requested' | 'accepted' | 'completed' | 'cancelled' | 'failed';
  fromAgent?: string;
  toAgent?: string;
  reason?: string;
  requestedAt?: string;
  completedAt?: string;
}

export interface WebchatReadReceiptPayload extends BaseFCMPayload {
  platform: 'webchat';
  chatId: string;
  messageId: string;
  readBy: {
    id: string;
    name: string;
    readAt: string;
  };
}

// ============================================
// PLAYGROUND PAYLOADS
// ============================================

export interface PlaygroundAgentResponsePayload extends BaseFCMPayload {
  platform: 'playground';
  agentId: string;
  sessionId: string;
  testId?: string;
  response: {
    text: string;
    confidence?: number;
    processingTime?: number;
    metadata?: Record<string, any>;
  };
  status: 'success' | 'error' | 'partial';
  error?: {
    code: string;
    message: string;
  };
}

export interface PlaygroundStreamPayload extends BaseFCMPayload {
  platform: 'playground';
  agentId: string;
  sessionId: string;
  testId?: string;
  chunk: {
    text: string;
    index: number;
    isComplete: boolean;
  };
  streamId: string;
}

export interface PlaygroundTestPayload extends BaseFCMPayload {
  platform: 'playground';
  agentId: string;
  testId: string;
  sessionId: string;
  status: 'started' | 'completed' | 'failed';
  results?: {
    success: boolean;
    duration: number;
    errors?: string[];
  };
}

export interface PlaygroundSessionPayload extends BaseFCMPayload {
  platform: 'playground';
  agentId: string;
  sessionId: string;
  action: 'created' | 'updated' | 'deleted';
  metadata?: Record<string, any>;
}

// ============================================
// MONITOR PAYLOADS
// ============================================

export interface MonitorMessagePayload extends BaseFCMPayload {
  platform: 'monitor';
  chatId: string;
  channelType: 'whatsapp' | 'instagram' | 'messenger' | 'webchat';
  message: {
    id: string;
    text: string;
    type: 'text' | 'image' | 'document' | 'audio' | 'video' | 'sticker';
    mediaUrl?: string;
    timestamp: string;
  };
  contact: {
    phone?: string;
    name: string;
    profilePic?: string;
    userId?: string;
  };
  priority: 'low' | 'normal' | 'high' | 'critical';
  assignedAgent?: string;
}

export interface MonitorWhatsAppPayload extends MonitorMessagePayload {
  channelType: 'whatsapp';
  whatsappData?: {
    messageStatus?: 'sent' | 'delivered' | 'read' | 'failed';
    templateName?: string;
    businessPhone?: string;
  };
}

export interface MonitorInstagramPayload extends MonitorMessagePayload {
  channelType: 'instagram';
  instagramData?: {
    storyId?: string;
    postId?: string;
    commentId?: string;
    mentionType?: 'story' | 'post' | 'comment';
  };
}

export interface MonitorChannelStatusPayload extends BaseFCMPayload {
  platform: 'monitor';
  channelType: 'whatsapp' | 'instagram' | 'messenger' | 'webchat';
  status: 'online' | 'offline' | 'error';
  metadata?: {
    lastSeen?: string;
    errorMessage?: string;
    errorCode?: string;
  };
}

export interface MonitorQueuePayload extends BaseFCMPayload {
  platform: 'monitor';
  queueSize: number;
  waitingChats: number;
  assignedChats: number;
  channelType?: 'whatsapp' | 'instagram' | 'messenger' | 'webchat';
}

export interface MonitorAgentAssignmentPayload extends BaseFCMPayload {
  platform: 'monitor';
  chatId: string;
  agentId: string;
  agentName: string;
  channelType: 'whatsapp' | 'instagram' | 'messenger' | 'webchat';
  assignedAt: string;
}

// ============================================
// SYSTEM PAYLOADS
// ============================================

export interface SystemConnectionPayload {
  platform: 'system';
  status: 'connected' | 'disconnected' | 'reconnecting';
  timestamp: string;
}

export interface SystemTokenPayload {
  platform: 'system';
  action: 'registered' | 'refreshed' | 'failed';
  token?: string;
  error?: {
    code: string;
    message: string;
  };
  timestamp: string;
}

export interface SystemErrorPayload {
  platform: 'system';
  error: {
    code: string;
    message: string;
    stack?: string;
  };
  context?: Record<string, any>;
  timestamp: string;
}

export interface SystemNotificationPermissionPayload {
  platform: 'system';
  permission: 'granted' | 'denied' | 'default';
  timestamp: string;
}

// ============================================
// UNION TYPES
// ============================================

export type WebchatPayload =
  | WebchatMessagePayload
  | WebchatTypingPayload
  | WebchatSessionPayload
  | WebchatHandoffPayload
  | WebchatReadReceiptPayload;

export type PlaygroundPayload =
  | PlaygroundAgentResponsePayload
  | PlaygroundStreamPayload
  | PlaygroundTestPayload
  | PlaygroundSessionPayload;

export type MonitorPayload =
  | MonitorMessagePayload
  | MonitorWhatsAppPayload
  | MonitorInstagramPayload
  | MonitorChannelStatusPayload
  | MonitorQueuePayload
  | MonitorAgentAssignmentPayload;

export type SystemPayload =
  | SystemConnectionPayload
  | SystemTokenPayload
  | SystemErrorPayload
  | SystemNotificationPermissionPayload;

export type FCMPayload =
  | WebchatPayload
  | PlaygroundPayload
  | MonitorPayload
  | SystemPayload;

// ============================================
// PAYLOAD METADATA (for dispatcher)
// ============================================

export interface FCMEventMetadata {
  _eventType: string;
  _platform: string;
  _feature: string;
  _action: string;
  _dispatchedAt: string;
}

export type EnrichedFCMPayload<T extends FCMPayload = FCMPayload> = T & FCMEventMetadata;

