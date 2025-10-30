/**
 * FCM Message Router
 * 
 * Routes incoming FCM messages to appropriate events based on platform and type
 */

import { dispatchFCMEvent } from '~/utils/fcm';
import { FCM_EVENTS } from '~/constants/fcm';
import type { FCMPayload } from '~/types/fcm';

interface RawFCMMessage {
  data: {
    platform?: string;
    eventType?: string;
    route?: string;
    chatId?: string;
    sessionId?: string;
    agentId?: string;
    channelType?: string;
    message?: string;
    messageData?: string;
    [key: string]: any;
  };
  notification?: {
    title?: string;
    body?: string;
  };
}

/**
 * Route incoming FCM message to appropriate event
 */
export function routeFCMMessage(rawMessage: RawFCMMessage): void {
  const { platform, eventType, ...data } = rawMessage.data;
  
  try {
    // Parse nested JSON fields
    const parsedData = parseNestedFields(data);

    // Route based on platform
    switch (platform) {
      case 'webchat':
        routeWebchatMessage(eventType || 'message_received', parsedData);
        break;

      case 'playground':
        routePlaygroundMessage(eventType || 'agent_response', parsedData);
        break;

      case 'monitor':
        routeMonitorMessage(eventType || 'message_received', parsedData);
        break;

      default:
        console.warn('[FCM Router] Unknown platform:', platform);
        // Dispatch generic event
        dispatchFCMEvent(FCM_EVENTS.SYSTEM.ERROR, {
          platform: 'system',
          error: {
            code: 'UNKNOWN_PLATFORM',
            message: `Unknown platform: ${platform}`,
          },
          timestamp: new Date().toISOString(),
        });
    }
  } catch (error) {
    console.error('[FCM Router] Error routing message:', error);
    dispatchFCMEvent(FCM_EVENTS.SYSTEM.ERROR, {
      platform: 'system',
      error: {
        code: 'ROUTING_ERROR',
        message: error instanceof Error ? error.message : 'Unknown error',
      },
      timestamp: new Date().toISOString(),
    });
  }
}

/**
 * Parse nested JSON fields in message data
 */
function parseNestedFields(data: Record<string, any>): Record<string, any> {
  const parsed = { ...data };

  // Fields that might be JSON strings
  const jsonFields = ['messageData', 'senderData', 'metadata', 'message'];

  jsonFields.forEach(field => {
    if (typeof parsed[field] === 'string') {
      try {
        parsed[field] = JSON.parse(parsed[field]);
      } catch {
        // Keep as string if not valid JSON
      }
    }
  });

  return parsed;
}

/**
 * Route webchat messages
 */
function routeWebchatMessage(eventType: string, data: Record<string, any>): void {
  const eventMap: Record<string, string> = {
    'message_received': FCM_EVENTS.WEBCHAT.MESSAGE_RECEIVED,
    'message_sent': FCM_EVENTS.WEBCHAT.MESSAGE_SENT,
    'typing_started': FCM_EVENTS.WEBCHAT.TYPING_STARTED,
    'typing_stopped': FCM_EVENTS.WEBCHAT.TYPING_STOPPED,
    'message_read': FCM_EVENTS.WEBCHAT.MESSAGE_READ,
    'message_delivered': FCM_EVENTS.WEBCHAT.MESSAGE_DELIVERED,
    'user_joined': FCM_EVENTS.WEBCHAT.USER_JOINED,
    'user_left': FCM_EVENTS.WEBCHAT.USER_LEFT,
    'session_started': FCM_EVENTS.WEBCHAT.SESSION_STARTED,
    'session_ended': FCM_EVENTS.WEBCHAT.SESSION_ENDED,
    'handoff_requested': FCM_EVENTS.WEBCHAT.HANDOFF_REQUESTED,
    'handoff_completed': FCM_EVENTS.WEBCHAT.HANDOFF_COMPLETED,
  };

  const mappedEvent = eventMap[eventType];
  if (mappedEvent) {
    dispatchFCMEvent(mappedEvent, {
      platform: 'webchat',
      timestamp: new Date().toISOString(),
      ...data,
    });
  } else {
    console.warn('[FCM Router] Unknown webchat event type:', eventType);
  }
}

/**
 * Route playground messages
 */
function routePlaygroundMessage(eventType: string, data: Record<string, any>): void {
  const eventMap: Record<string, string> = {
    'agent_response': FCM_EVENTS.PLAYGROUND.AGENT_RESPONSE,
    'agent_error': FCM_EVENTS.PLAYGROUND.AGENT_ERROR,
    'agent_thinking': FCM_EVENTS.PLAYGROUND.AGENT_THINKING,
    'agent_completed': FCM_EVENTS.PLAYGROUND.AGENT_COMPLETED,
    'stream_started': FCM_EVENTS.PLAYGROUND.STREAM_STARTED,
    'stream_chunk': FCM_EVENTS.PLAYGROUND.STREAM_CHUNK,
    'stream_ended': FCM_EVENTS.PLAYGROUND.STREAM_ENDED,
    'test_started': FCM_EVENTS.PLAYGROUND.TEST_STARTED,
    'test_completed': FCM_EVENTS.PLAYGROUND.TEST_COMPLETED,
    'test_failed': FCM_EVENTS.PLAYGROUND.TEST_FAILED,
  };

  const mappedEvent = eventMap[eventType];
  if (mappedEvent) {
    dispatchFCMEvent(mappedEvent, {
      platform: 'playground',
      timestamp: new Date().toISOString(),
      ...data,
    });
  } else {
    console.warn('[FCM Router] Unknown playground event type:', eventType);
  }
}

/**
 * Route monitor messages (multi-channel)
 */
function routeMonitorMessage(eventType: string, data: Record<string, any>): void {
  const { channelType } = data;

  // Channel-specific events
  const channelEventMap: Record<string, Record<string, string>> = {
    whatsapp: {
      'message_received': FCM_EVENTS.MONITOR.WHATSAPP.MESSAGE_RECEIVED,
      'message_sent': FCM_EVENTS.MONITOR.WHATSAPP.MESSAGE_SENT,
      'status_updated': FCM_EVENTS.MONITOR.WHATSAPP.STATUS_UPDATED,
      'template_sent': FCM_EVENTS.MONITOR.WHATSAPP.TEMPLATE_SENT,
    },
    instagram: {
      'message_received': FCM_EVENTS.MONITOR.INSTAGRAM.MESSAGE_RECEIVED,
      'message_sent': FCM_EVENTS.MONITOR.INSTAGRAM.MESSAGE_SENT,
      'story_reply': FCM_EVENTS.MONITOR.INSTAGRAM.STORY_REPLY,
      'comment_received': FCM_EVENTS.MONITOR.INSTAGRAM.COMMENT_RECEIVED,
    },
    messenger: {
      'message_received': FCM_EVENTS.MONITOR.MESSENGER.MESSAGE_RECEIVED,
      'message_sent': FCM_EVENTS.MONITOR.MESSENGER.MESSAGE_SENT,
    },
  };

  // Generic events
  const genericEventMap: Record<string, string> = {
    'message_received': FCM_EVENTS.MONITOR.MESSAGE_RECEIVED,
    'message_sent': FCM_EVENTS.MONITOR.MESSAGE_SENT,
    'channel_status': FCM_EVENTS.MONITOR.CHANNEL_STATUS,
    'bulk_update': FCM_EVENTS.MONITOR.BULK_UPDATE,
    'agent_assigned': FCM_EVENTS.MONITOR.AGENT_ASSIGNED,
    'queue_updated': FCM_EVENTS.MONITOR.QUEUE_UPDATED,
  };

  // Dispatch channel-specific event if applicable
  const channelEvent = channelEventMap[channelType]?.[eventType];
  if (channelEvent) {
    dispatchFCMEvent(channelEvent, {
      platform: 'monitor',
      timestamp: new Date().toISOString(),
      ...data,
    });
  }

  // Also dispatch generic event
  const genericEvent = genericEventMap[eventType];
  if (genericEvent) {
    dispatchFCMEvent(genericEvent, {
      platform: 'monitor',
      timestamp: new Date().toISOString(),
      ...data,
    });
  }

  if (!channelEvent && !genericEvent) {
    console.warn('[FCM Router] Unknown monitor event type:', eventType);
  }
}

export default routeFCMMessage;

