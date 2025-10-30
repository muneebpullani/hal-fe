/**
 * useFCMFeature Hook
 * 
 * Listen to all events for a specific feature (e.g., all message events, all typing events)
 */

import { useEffect, useCallback } from 'react';
import type { EnrichedFCMPayload } from '~/types/fcm/payloads';

export type FCMFeatureHandler = (payload: EnrichedFCMPayload & { originalEventType: string }) => void;

/**
 * Listen to all events for a feature
 * 
 * @param featurePattern - Feature wildcard pattern (e.g., 'fcm:webchat:message:*')
 * @param handler - Callback function to handle all feature events
 * @param deps - Dependencies array for the handler
 * 
 * @example
 * ```tsx
 * import { FCM_FEATURE_WILDCARDS } from '~/constants/fcm';
 * 
 * // Listen to all webchat message events
 * useFCMFeature(FCM_FEATURE_WILDCARDS.WEBCHAT_MESSAGES, (payload) => {
 *   console.log('Message event:', payload._action); // 'received', 'sent', 'updated', etc.
 *   
 *   switch (payload._action) {
 *     case 'received':
 *       handleMessageReceived(payload);
 *       break;
 *     case 'sent':
 *       handleMessageSent(payload);
 *       break;
 *   }
 * }, []);
 * ```
 */
export function useFCMFeature(
  featurePattern: string,
  handler: FCMFeatureHandler,
  deps: React.DependencyList = []
): void {
  const memoizedHandler = useCallback(handler, deps);

  useEffect(() => {
    // Wrapper to extract detail from CustomEvent
    const wrappedHandler = (event: Event) => {
      const customEvent = event as CustomEvent<EnrichedFCMPayload & { originalEventType: string }>;
      memoizedHandler(customEvent.detail);
    };

    // Add event listener
    window.addEventListener(featurePattern, wrappedHandler);

    // Cleanup on unmount
    return () => {
      window.removeEventListener(featurePattern, wrappedHandler);
    };
  }, [featurePattern, memoizedHandler]);
}

export default useFCMFeature;

