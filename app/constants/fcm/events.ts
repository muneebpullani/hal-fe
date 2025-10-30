/**
 * FCM Event Constants
 * 
 * Event Naming Convention: fcm:{platform}:{feature}:{action}
 * 
 * - platform: webchat, playground, monitor, system
 * - feature: message, typing, status, agent, session, etc.
 * - action: received, sent, updated, started, stopped, etc.
 * 
 * Benefits:
 * - Clear hierarchy and traceability
 * - Easy to filter by platform or feature
 * - Supports wildcard listeners
 * - Autocomplete-friendly
 */

export const FCM_EVENTS = {
  // ============================================
  // WEBCHAT EVENTS
  // ============================================
  WEBCHAT: {
    // Message events
    MESSAGE_RECEIVED: 'fcm:webchat:message:received',
    MESSAGE_SENT: 'fcm:webchat:message:sent',
    MESSAGE_UPDATED: 'fcm:webchat:message:updated',
    MESSAGE_DELETED: 'fcm:webchat:message:deleted',
    MESSAGE_FAILED: 'fcm:webchat:message:failed',
    
    // Typing events
    TYPING_STARTED: 'fcm:webchat:typing:started',
    TYPING_STOPPED: 'fcm:webchat:typing:stopped',
    
    // Status events
    USER_JOINED: 'fcm:webchat:user:joined',
    USER_LEFT: 'fcm:webchat:user:left',
    USER_ONLINE: 'fcm:webchat:user:online',
    USER_OFFLINE: 'fcm:webchat:user:offline',
    
    // Read receipts
    MESSAGE_READ: 'fcm:webchat:message:read',
    MESSAGE_DELIVERED: 'fcm:webchat:message:delivered',
    
    // Session events
    SESSION_STARTED: 'fcm:webchat:session:started',
    SESSION_ENDED: 'fcm:webchat:session:ended',
    SESSION_TRANSFERRED: 'fcm:webchat:session:transferred',
    
    // Handoff events
    HANDOFF_REQUESTED: 'fcm:webchat:handoff:requested',
    HANDOFF_ACCEPTED: 'fcm:webchat:handoff:accepted',
    HANDOFF_COMPLETED: 'fcm:webchat:handoff:completed',
    HANDOFF_CANCELLED: 'fcm:webchat:handoff:cancelled',
    HANDOFF_FAILED: 'fcm:webchat:handoff:failed',
  },

  // ============================================
  // PLAYGROUND EVENTS
  // ============================================
  PLAYGROUND: {
    // Agent events
    AGENT_RESPONSE: 'fcm:playground:agent:response',
    AGENT_ERROR: 'fcm:playground:agent:error',
    AGENT_THINKING: 'fcm:playground:agent:thinking',
    AGENT_COMPLETED: 'fcm:playground:agent:completed',
    
    // Test events
    TEST_STARTED: 'fcm:playground:test:started',
    TEST_COMPLETED: 'fcm:playground:test:completed',
    TEST_FAILED: 'fcm:playground:test:failed',
    TEST_UPDATED: 'fcm:playground:test:updated',
    
    // Configuration events
    CONFIG_UPDATED: 'fcm:playground:config:updated',
    
    // Streaming events
    STREAM_STARTED: 'fcm:playground:stream:started',
    STREAM_CHUNK: 'fcm:playground:stream:chunk',
    STREAM_ENDED: 'fcm:playground:stream:ended',
    STREAM_ERROR: 'fcm:playground:stream:error',
    
    // Session events
    SESSION_CREATED: 'fcm:playground:session:created',
    SESSION_UPDATED: 'fcm:playground:session:updated',
    SESSION_DELETED: 'fcm:playground:session:deleted',
  },

  // ============================================
  // MONITOR EVENTS (Multi-channel)
  // ============================================
  MONITOR: {
    // Generic message events (all channels)
    MESSAGE_RECEIVED: 'fcm:monitor:message:received',
    MESSAGE_SENT: 'fcm:monitor:message:sent',
    MESSAGE_UPDATED: 'fcm:monitor:message:updated',
    
    // WhatsApp specific
    WHATSAPP: {
      MESSAGE_RECEIVED: 'fcm:monitor:whatsapp:message:received',
      MESSAGE_SENT: 'fcm:monitor:whatsapp:message:sent',
      STATUS_UPDATED: 'fcm:monitor:whatsapp:status:updated',
      TEMPLATE_SENT: 'fcm:monitor:whatsapp:template:sent',
      MEDIA_RECEIVED: 'fcm:monitor:whatsapp:media:received',
    },
    
    // Instagram specific
    INSTAGRAM: {
      MESSAGE_RECEIVED: 'fcm:monitor:instagram:message:received',
      MESSAGE_SENT: 'fcm:monitor:instagram:message:sent',
      STORY_REPLY: 'fcm:monitor:instagram:story:reply',
      COMMENT_RECEIVED: 'fcm:monitor:instagram:comment:received',
      MENTION_RECEIVED: 'fcm:monitor:instagram:mention:received',
    },
    
    // Messenger specific
    MESSENGER: {
      MESSAGE_RECEIVED: 'fcm:monitor:messenger:message:received',
      MESSAGE_SENT: 'fcm:monitor:messenger:message:sent',
      REACTION_ADDED: 'fcm:monitor:messenger:reaction:added',
    },
    
    // Monitor-specific events
    CHANNEL_STATUS: 'fcm:monitor:channel:status',
    BULK_UPDATE: 'fcm:monitor:bulk:update',
    QUEUE_UPDATED: 'fcm:monitor:queue:updated',
    AGENT_ASSIGNED: 'fcm:monitor:agent:assigned',
    CHAT_TRANSFERRED: 'fcm:monitor:chat:transferred',
    PRIORITY_CHANGED: 'fcm:monitor:priority:changed',
  },

  // ============================================
  // SYSTEM EVENTS (Cross-platform)
  // ============================================
  SYSTEM: {
    CONNECTION_STATUS: 'fcm:system:connection:status',
    TOKEN_REFRESH: 'fcm:system:token:refresh',
    TOKEN_REGISTERED: 'fcm:system:token:registered',
    TOKEN_FAILED: 'fcm:system:token:failed',
    ERROR: 'fcm:system:error',
    NOTIFICATION_PERMISSION: 'fcm:system:notification:permission',
    INITIALIZATION_COMPLETE: 'fcm:system:initialization:complete',
    INITIALIZATION_FAILED: 'fcm:system:initialization:failed',
  },
} as const;

/**
 * Platform wildcards for listening to all events on a platform
 */
export const FCM_PLATFORM_WILDCARDS = {
  WEBCHAT: 'fcm:webchat:*',
  PLAYGROUND: 'fcm:playground:*',
  MONITOR: 'fcm:monitor:*',
  SYSTEM: 'fcm:system:*',
  ALL: 'fcm:*',
} as const;

/**
 * Feature wildcards for listening to all events of a feature type
 */
export const FCM_FEATURE_WILDCARDS = {
  // Webchat features
  WEBCHAT_MESSAGES: 'fcm:webchat:message:*',
  WEBCHAT_TYPING: 'fcm:webchat:typing:*',
  WEBCHAT_SESSIONS: 'fcm:webchat:session:*',
  WEBCHAT_HANDOFFS: 'fcm:webchat:handoff:*',
  
  // Playground features
  PLAYGROUND_AGENT: 'fcm:playground:agent:*',
  PLAYGROUND_STREAM: 'fcm:playground:stream:*',
  PLAYGROUND_TEST: 'fcm:playground:test:*',
  
  // Monitor features
  MONITOR_WHATSAPP: 'fcm:monitor:whatsapp:*',
  MONITOR_INSTAGRAM: 'fcm:monitor:instagram:*',
  MONITOR_MESSENGER: 'fcm:monitor:messenger:*',
} as const;

/**
 * Helper to extract platform from event type
 */
export function extractPlatform(eventType: string): string {
  const match = eventType.match(/^fcm:(\w+):/);
  return match ? match[1] : 'unknown';
}

/**
 * Helper to extract feature from event type
 */
export function extractFeature(eventType: string): string {
  const match = eventType.match(/^fcm:\w+:(\w+):/);
  return match ? match[1] : 'unknown';
}

/**
 * Helper to extract action from event type
 */
export function extractAction(eventType: string): string {
  const parts = eventType.split(':');
  return parts[parts.length - 1] || 'unknown';
}

/**
 * Helper to check if event type is valid FCM event
 */
export function isValidFCMEvent(eventType: string): boolean {
  return eventType.startsWith('fcm:');
}

/**
 * Helper to check if event matches wildcard pattern
 */
export function matchesWildcard(eventType: string, wildcardPattern: string): boolean {
  if (!wildcardPattern.includes('*')) {
    return eventType === wildcardPattern;
  }
  
  const pattern = wildcardPattern.replace('*', '.*');
  const regex = new RegExp(`^${pattern}$`);
  return regex.test(eventType);
}

/**
 * Flatten all event constants for validation
 */
function flattenEvents(obj: any, prefix = ''): string[] {
  let events: string[] = [];
  
  for (const [key, value] of Object.entries(obj)) {
    if (typeof value === 'string') {
      events.push(value);
    } else if (typeof value === 'object' && value !== null) {
      events = events.concat(flattenEvents(value, `${prefix}${key}.`));
    }
  }
  
  return events;
}

/**
 * All valid FCM events (flat array)
 */
export const ALL_FCM_EVENTS = flattenEvents(FCM_EVENTS);

/**
 * Event type utilities
 */
export type FCMEventType = typeof ALL_FCM_EVENTS[number];
export type FCMPlatform = 'webchat' | 'playground' | 'monitor' | 'system';
export type FCMFeature = string; // Dynamic based on platform
export type FCMAction = string; // Dynamic based on feature

/**
 * Export for convenience
 */
export default FCM_EVENTS;

