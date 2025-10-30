/**
 * Authentication API Endpoints
 * 
 * This file defines all authentication-related API endpoints for the frontend.
 * All dashboard authentication endpoints are prefixed with /auth/dashboard/
 * for better organization and consistency.
 * 
 * Updated endpoints:
 * - LOGIN: Now uses /auth/dashboard/login (was /auth/login)
 * - ME: Now uses /auth/dashboard/me (was /auth/me)
 * - REFRESH: Now uses /auth/dashboard/refresh (was /auth/refresh)
 * - REFRESH_TENANT_TOKEN: Now uses /auth/dashboard/refresh-tenant-token
 * 
 * Legacy endpoints (to be updated):
 * - LOGOUT, REGISTER, SIGNUP, etc. still use old patterns
 */

export const AUTH_ENDPOINTS = {
  LOGIN: '/auth/dashboard/login',
  LOGOUT: '/auth/dashboard/logout',
  ME: '/auth/dashboard/me',
  USER_STATE: '/me/state',
  REFRESH: '/auth/dashboard/refresh',
  REFRESH_TENANT_TOKEN: '/auth/dashboard/refresh-tenant-token',
  REGISTER: '/auth/register',
  SIGNUP: '/auth/signup',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: '/auth/reset-password',
  VERIFY_EMAIL: '/auth/verify-email',
  CHANGE_PASSWORD: '/auth/change-password',
} as const;

export type AuthEndpoint = typeof AUTH_ENDPOINTS[keyof typeof AUTH_ENDPOINTS];