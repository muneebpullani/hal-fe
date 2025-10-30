/**
 * Platform Detection Utility
 * 
 * Maps frontend routes to backend platform types for FCM token registration
 * and message routing.
 */

export type Platform = 'webchat' | 'playground' | 'monitor';

/**
 * Detect platform from current pathname
 * 
 * @param pathname - The current pathname (from window.location.pathname or useLocation())
 * @returns The platform type or null if not a platform-specific route
 * 
 * @example
 * ```ts
 * detectPlatformFromPath('/chat-playground') // 'playground'
 * detectPlatformFromPath('/test-tenant/chat') // 'webchat'
 * detectPlatformFromPath('/chat-monitor') // 'monitor'
 * detectPlatformFromPath('/dashboard') // null (not a platform route)
 * ```
 */
export function detectPlatformFromPath(pathname: string): Platform | null {
  // Remove leading slash and normalize
  const normalizedPath = pathname.toLowerCase().replace(/^\//, '');
  
  // Playground: /chat-playground
  if (normalizedPath.startsWith('chat-playground')) {
    return 'playground';
  }
  
  // Webchat: /:tenantSlug/chat (public customer chat)
  // Pattern: any-slug/chat
  if (normalizedPath.includes('/chat') && !normalizedPath.includes('chat-monitor') && !normalizedPath.includes('chat-playground')) {
    return 'webchat';
  }
  
  // Monitor: /chat-monitor (multi-channel monitoring)
  if (normalizedPath.startsWith('chat-monitor')) {
    return 'monitor';
  }
  
  // Return null for non-platform routes (dashboard, settings, etc.)
  // These routes don't need platform-specific FCM registration
  return null;
}

/**
 * Check if current route requires FCM token registration
 * Only register FCM for platform-specific routes
 */
export function shouldRegisterFCMToken(pathname: string): boolean {
  const platform = detectPlatformFromPath(pathname);
  
  // Only register FCM if we're on a platform-specific route
  return platform !== null;
}

/**
 * Get platform display name for UI
 */
export function getPlatformDisplayName(platform: Platform): string {
  const displayNames: Record<Platform, string> = {
    webchat: 'Web Chat',
    playground: 'Playground',
    monitor: 'Chat Monitor'
  };
  
  return displayNames[platform];
}

/**
 * Check if platform supports real-time notifications
 */
export function platformSupportsNotifications(platform: Platform): boolean {
  // All platforms support FCM notifications
  // But you might want to disable for specific platforms in the future
  return true;
}