/**
 * useFCMPlatform Hook
 * 
 * Listen to all events for a specific platform (wildcard)
 */

import { useEffect, useCallback } from 'react';
import { FCM_PLATFORM_WILDCARDS } from '~/constants/fcm/events';
import type { EnrichedFCMPayload } from '~/types/fcm/payloads';

export type FCMPlatformHandler = (payload: EnrichedFCMPayload & { originalEventType: string }) => void;

/**
 * Listen to all events for a platform
 * 
 * @param platform - Platform name ('webchat', 'playground', 'monitor', 'system')
 * @param handler - Callback function to handle all platform events
 * @param deps - Dependencies array for the handler
 * 
 * @example
 * ```tsx
 * useFCMPlatform('webchat', (payload) => {
 *   console.log('Webchat event:', payload.originalEventType);
 *   console.log('Platform:', payload._platform);
 *   console.log('Feature:', payload._feature);
 *   console.log('Action:', payload._action);
 *   
 *   // Route based on feature/action
 *   if (payload._feature === 'message' && payload._action === 'received') {
 *     handleNewMessage(payload);
 *   }
 * }, []);
 * ```
 */
export function useFCMPlatform(
  platform: 'webchat' | 'playground' | 'monitor' | 'system' | 'all',
  handler: FCMPlatformHandler,
  deps: React.DependencyList = []
): void {
  const memoizedHandler = useCallback(handler, deps);

  useEffect(() => {
    // Get wildcard pattern for platform
    const wildcardPattern = platform === 'all' 
      ? FCM_PLATFORM_WILDCARDS.ALL 
      : `fcm:${platform}:*`;

    // Wrapper to extract detail from CustomEvent
    const wrappedHandler = (event: Event) => {
      const customEvent = event as CustomEvent<EnrichedFCMPayload & { originalEventType: string }>;
      memoizedHandler(customEvent.detail);
    };

    // Add event listener
    window.addEventListener(wildcardPattern, wrappedHandler);

    // Cleanup on unmount
    return () => {
      window.removeEventListener(wildcardPattern, wrappedHandler);
    };
  }, [platform, memoizedHandler]);
}

export default useFCMPlatform;

