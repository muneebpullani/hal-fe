/**
 * useFCMEvent Hook
 * 
 * Listen to a specific FCM event with full TypeScript support
 */

import { useEffect, useCallback } from 'react';
import type { EnrichedFCMPayload, FCMPayload } from '~/types/fcm/payloads';

export type FCMEventHandler<T extends FCMPayload = FCMPayload> = (
  payload: EnrichedFCMPayload<T>
) => void;

/**
 * Listen to a specific FCM event
 * 
 * @param eventType - The FCM event type (e.g., 'fcm:webchat:message:received')
 * @param handler - Callback function to handle the event
 * @param deps - Dependencies array for the handler (similar to useCallback)
 * 
 * @example
 * ```tsx
 * import { FCM_EVENTS } from '~/constants/fcm';
 * import type { WebchatMessagePayload } from '~/types/fcm';
 * 
 * useFCMEvent<WebchatMessagePayload>(
 *   FCM_EVENTS.WEBCHAT.MESSAGE_RECEIVED,
 *   (payload) => {
 *     console.log('New message:', payload.message);
 *     setMessages(prev => [...prev, payload.message]);
 *   },
 *   []
 * );
 * ```
 */
export function useFCMEvent<T extends FCMPayload = FCMPayload>(
  eventType: string,
  handler: FCMEventHandler<T>,
  deps: React.DependencyList = []
): void {
  // Memoize handler with user-provided dependencies
  const memoizedHandler = useCallback(handler, deps);

  useEffect(() => {
    // Wrapper to extract detail from CustomEvent
    const wrappedHandler = (event: Event) => {
      const customEvent = event as CustomEvent<EnrichedFCMPayload<T>>;
      memoizedHandler(customEvent.detail);
    };

    // Add event listener
    window.addEventListener(eventType, wrappedHandler);

    // Cleanup on unmount
    return () => {
      window.removeEventListener(eventType, wrappedHandler);
    };
  }, [eventType, memoizedHandler]);
}

export default useFCMEvent;

