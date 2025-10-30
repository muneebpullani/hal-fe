/**
 * Firebase Custom Claims Utilities
 * =================================
 * 
 * Utilities for reading and validating custom claims from Firebase ID tokens.
 * Supports gradual rollout from dual Firebase projects to unified project.
 */

import { type User } from 'firebase/auth';

/**
 * User type from custom claims
 */
export type UserType = 'dashboard' | 'webchat_guest' | 'webchat_registered';

/**
 * Platform type from custom claims
 */
export type Platform = 'dashboard' | 'webchat' | 'playground' | 'monitor';

/**
 * Custom claims structure (matches backend)
 */
export interface CustomClaims {
  // User identification
  userType?: UserType;
  platform?: Platform;
  
  // Dashboard users
  userId?: string;        // Database user ID
  tenantId?: string;
  role?: string;
  permissions?: string[];
  
  // Webchat users
  contactId?: string;
  sessionId?: string;
  tenantSlug?: string;
  authType?: string;
  
  // Legacy fields (for backward compatibility)
  user_id?: string;
  firebase_uid?: string;
  dashboard_user?: boolean;
  tenant_slug?: string;
  auth_type?: string;
  session_id?: string;
}

/**
 * Get custom claims from Firebase user
 * 
 * @param user Firebase user object
 * @returns Custom claims or null
 */
export async function getCustomClaims(user: User | null): Promise<CustomClaims | null> {
  if (!user) {
    return null;
  }
  
  try {
    const idTokenResult = await user.getIdTokenResult();
    const claims = idTokenResult.claims as CustomClaims;
    
    console.log('📋 Custom Claims:', claims);
    return claims;
  } catch (error) {
    console.error('❌ Error getting custom claims:', error);
    return null;
  }
}

/**
 * Get user type from claims
 * 
 * @param claims Custom claims
 * @returns User type
 */
export function getUserType(claims: CustomClaims | null): UserType | null {
  if (!claims) return null;
  
  // New format
  if (claims.userType) {
    return claims.userType;
  }
  
  // Legacy format detection
  if (claims.dashboard_user || claims.role) {
    return 'dashboard';
  }
  
  if (claims.auth_type === 'guest' || claims.authType === 'guest') {
    return 'webchat_guest';
  }
  
  if (claims.tenant_slug || claims.tenantSlug) {
    return 'webchat_registered';
  }
  
  return null;
}

/**
 * Get platform from claims
 * 
 * @param claims Custom claims
 * @returns Platform
 */
export function getPlatform(claims: CustomClaims | null): Platform | null {
  if (!claims) return null;
  
  // New format
  if (claims.platform) {
    return claims.platform;
  }
  
  // Legacy format - infer from other fields
  if (claims.dashboard_user || claims.role || claims.permissions) {
    return 'dashboard';
  }
  
  if (claims.tenant_slug || claims.tenantSlug || claims.contactId) {
    return 'webchat';
  }
  
  return null;
}

/**
 * Check if user has dashboard access
 * 
 * @param claims Custom claims
 * @returns True if user is a dashboard user
 */
export function isDashboardUser(claims: CustomClaims | null): boolean {
  const userType = getUserType(claims);
  return userType === 'dashboard';
}

/**
 * Check if user is a webchat user
 * 
 * @param claims Custom claims
 * @returns True if user is a webchat user
 */
export function isWebchatUser(claims: CustomClaims | null): boolean {
  const userType = getUserType(claims);
  return userType === 'webchat_guest' || userType === 'webchat_registered';
}

/**
 * Check if token is from unified Firebase (hal-ai-30790)
 * 
 * @param user Firebase user
 * @returns True if using unified Firebase
 */
export async function isUnifiedFirebaseToken(user: User | null): Promise<boolean> {
  if (!user) return false;
  
  try {
    const idTokenResult = await user.getIdTokenResult();
    
    // Check issuer to determine which Firebase project issued the token
    const issuer = idTokenResult.claims.iss as string;
    
    // Unified Firebase: hal-ai-30790
    // Legacy Firebase: hello-firebase-e1c7b
    const isUnified = issuer?.includes('hal-ai-30790');
    
    console.log(`🔍 Token Issuer: ${issuer}`);
    console.log(`✅ Unified Firebase: ${isUnified}`);
    
    return isUnified;
  } catch (error) {
    console.error('❌ Error checking token issuer:', error);
    return false;
  }
}

/**
 * Get tenant information from claims
 * 
 * @param claims Custom claims
 * @returns Tenant ID and slug
 */
export function getTenantInfo(claims: CustomClaims | null): {
  tenantId: string | null;
  tenantSlug: string | null;
} {
  if (!claims) {
    return { tenantId: null, tenantSlug: null };
  }
  
  return {
    tenantId: claims.tenantId || null,
    tenantSlug: claims.tenantSlug || claims.tenant_slug || null
  };
}

/**
 * Get user permissions from claims
 * 
 * @param claims Custom claims
 * @returns Array of permissions
 */
export function getPermissions(claims: CustomClaims | null): string[] {
  if (!claims || !claims.permissions) {
    return [];
  }
  
  return claims.permissions;
}

/**
 * Check if user has a specific permission
 * 
 * @param claims Custom claims
 * @param permission Permission to check
 * @returns True if user has the permission
 */
export function hasPermission(claims: CustomClaims | null, permission: string): boolean {
  const permissions = getPermissions(claims);
  return permissions.includes(permission);
}

/**
 * Log custom claims for debugging
 * 
 * @param user Firebase user
 */
export async function logCustomClaims(user: User | null): Promise<void> {
  if (!user) {
    console.log('⚠️ No user to check claims');
    return;
  }
  
  const claims = await getCustomClaims(user);
  const userType = getUserType(claims);
  const platform = getPlatform(claims);
  const isUnified = await isUnifiedFirebaseToken(user);
  
  console.log('=' . repeat(60));
  console.log('📋 CUSTOM CLAIMS SUMMARY');
  console.log('=' . repeat(60));
  console.log(`User Type: ${userType}`);
  console.log(`Platform: ${platform}`);
  console.log(`Unified Firebase: ${isUnified}`);
  console.log(`Firebase UID: ${user.uid}`);
  
  if (claims) {
    console.log('\nClaims:');
    Object.entries(claims).forEach(([key, value]) => {
      console.log(`  ${key}: ${JSON.stringify(value)}`);
    });
  }
  
  console.log('=' . repeat(60));
}

