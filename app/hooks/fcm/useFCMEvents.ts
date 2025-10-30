/**
 * useFCMEvents Hook
 * 
 * Listen to multiple FCM events at once
 */

import { useEffect } from 'react';
import type { EnrichedFCMPayload, FCMPayload } from '~/types/fcm/payloads';
import type { FCMEventHandler } from './useFCMEvent';

export type FCMEventHandlers = Record<string, FCMEventHandler<any>>;

/**
 * Listen to multiple FCM events
 * 
 * @param eventHandlers - Object mapping event types to handlers
 * 
 * @example
 * ```tsx
 * import { FCM_EVENTS } from '~/constants/fcm';
 * import type { WebchatMessagePayload, WebchatTypingPayload } from '~/types/fcm';
 * 
 * useFCMEvents({
 *   [FCM_EVENTS.WEBCHAT.MESSAGE_RECEIVED]: (payload: WebchatMessagePayload) => {
 *     console.log('New message:', payload.message);
 *     setMessages(prev => [...prev, payload.message]);
 *   },
 *   [FCM_EVENTS.WEBCHAT.TYPING_STARTED]: (payload: WebchatTypingPayload) => {
 *     console.log('User typing:', payload.userName);
 *     setIsTyping(true);
 *   },
 *   [FCM_EVENTS.WEBCHAT.TYPING_STOPPED]: (payload: WebchatTypingPayload) => {
 *     setIsTyping(false);
 *   },
 * });
 * ```
 */
export function useFCMEvents(eventHandlers: FCMEventHandlers): void {
  useEffect(() => {
    // Create wrapped handlers for each event
    const handlers = Object.entries(eventHandlers).map(([eventType, handler]) => {
      const wrappedHandler = (event: Event) => {
        const customEvent = event as CustomEvent<EnrichedFCMPayload>;
        handler(customEvent.detail);
      };

      // Add event listener
      window.addEventListener(eventType, wrappedHandler);

      return { eventType, wrappedHandler };
    });

    // Cleanup all listeners on unmount
    return () => {
      handlers.forEach(({ eventType, wrappedHandler }) => {
        window.removeEventListener(eventType, wrappedHandler);
      });
    };
  }, [eventHandlers]);
}

export default useFCMEvents;

