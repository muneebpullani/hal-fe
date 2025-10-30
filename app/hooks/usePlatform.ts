/**
 * usePlatform Hook
 * 
 * Detects the current platform based on the route and provides platform context.
 * Used for FCM token registration and platform-specific logic.
 */

import { useMemo } from 'react';
import { useLocation } from 'react-router';
import { detectPlatformFromPath, shouldRegisterFCMToken, type Platform } from '~/utils/platformDetection';

interface UsePlatformResult {
  /** Current platform based on route (null if not a platform route) */
  platform: Platform | null;
  /** Whether FCM token should be registered for this route */
  shouldRegisterFCM: boolean;
  /** Whether this is a platform-specific route */
  isPlatformRoute: boolean;
}

/**
 * Hook to detect current platform from route
 * 
 * @returns Platform context
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { platform, shouldRegisterFCM } = usePlatform();
 *   
 *   useEffect(() => {
 *     if (shouldRegisterFCM) {
 *       registerFCMToken(token, platform);
 *     }
 *   }, [platform, shouldRegisterFCM]);
 * }
 * ```
 */
export function usePlatform(): UsePlatformResult {
  const location = useLocation();
  
  const platform = useMemo(() => {
    return detectPlatformFromPath(location.pathname);
  }, [location.pathname]);
  
  const shouldRegisterFCM = useMemo(() => {
    return shouldRegisterFCMToken(location.pathname);
  }, [location.pathname]);
  
  const isPlatformRoute = useMemo(() => {
    // Check if this is a platform-specific route
    return platform !== null;
  }, [platform]);
  
  return {
    platform,
    shouldRegisterFCM,
    isPlatformRoute
  };
}

export default usePlatform;

