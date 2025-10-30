/**
 * Custom Claims Types
 * Defines the structure of Firebase custom claims for different platforms
 */

export type Platform = 'dashboard' | 'webchat' | 'playground';
export type UserType = 'dashboard' | 'webchat_guest' | 'webchat_registered';

/**
 * Base custom claims interface
 * Common fields for all platforms
 */
export interface BaseCustomClaims {
  userType: UserType;
  platform: Platform;
  tenantId: string;
  tenantSlug: string;
}

/**
 * Dashboard-specific custom claims
 */
export interface DashboardCustomClaims extends BaseCustomClaims {
  userType: 'dashboard';
  platform: 'dashboard';
  role: string;
  permissions: string[];
  userId: string;
}

/**
 * Webchat-specific custom claims
 */
export interface WebchatCustomClaims extends BaseCustomClaims {
  userType: 'webchat_guest' | 'webchat_registered';
  platform: 'webchat';
  contactId: string;
  sessionId: string;
}

/**
 * Playground-specific custom claims
 */
export interface PlaygroundCustomClaims extends BaseCustomClaims {
  userType: 'dashboard';
  platform: 'playground';
  userId: string;
  sessionId: string;
}

/**
 * Union type for all custom claims
 */
export type CustomClaims = DashboardCustomClaims | WebchatCustomClaims | PlaygroundCustomClaims;

/**
 * Type guard functions to check claim types
 */
export const isDashboardClaims = (claims: CustomClaims): claims is DashboardCustomClaims => {
  return claims.platform === 'dashboard' && claims.userType === 'dashboard';
};

export const isWebchatClaims = (claims: CustomClaims): claims is WebchatCustomClaims => {
  return claims.platform === 'webchat' && (claims.userType === 'webchat_guest' || claims.userType === 'webchat_registered');
};

export const isPlaygroundClaims = (claims: CustomClaims): claims is PlaygroundCustomClaims => {
  return claims.platform === 'playground' && claims.userType === 'dashboard';
};
