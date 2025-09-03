// Feature flags for development and testing
export const featureFlags = {
  // Enable user state routing now that we've fixed the authentication issue
  enableUserStateRouting: true,
  
  // Enable mock data for development
  enableMockData: true,
  
  // Enable debug logging
  enableDebugLogging: true,
} as const;

export type FeatureFlag = keyof typeof featureFlags;
