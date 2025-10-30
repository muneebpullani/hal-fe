/**
 * FCM Route Mappings
 * 
 * Maps platforms to their routes and vice versa
 */

export const PLATFORM_ROUTES = {
  webchat: '/webchat',
  playground: '/chat-playground',
  monitor: '/chat-monitor',
} as const;

export const ROUTE_PLATFORMS = {
  '/webchat': 'webchat',
  '/chat': 'webchat', // Alias
  '/chat-playground': 'playground',
  '/playground': 'playground', // Alias
  '/chat-monitor': 'monitor',
  '/monitor': 'monitor', // Alias
} as const;

/**
 * Get route for a platform
 */
export function getPlatformRoute(platform: string): string {
  return PLATFORM_ROUTES[platform as keyof typeof PLATFORM_ROUTES] || '/';
}

/**
 * Get platform for a route
 */
export function getRoutePlatform(route: string): string {
  return ROUTE_PLATFORMS[route as keyof typeof ROUTE_PLATFORMS] || 'unknown';
}

/**
 * Check if route is a known platform route
 */
export function isPlatformRoute(route: string): boolean {
  return route in ROUTE_PLATFORMS;
}

/**
 * Platform type
 */
export type Platform = keyof typeof PLATFORM_ROUTES;
export type PlatformRoute = typeof PLATFORM_ROUTES[Platform];

