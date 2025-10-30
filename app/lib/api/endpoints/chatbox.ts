/**
 * Chatbox API Endpoints
 * 
 * This file defines all webchat-related API endpoints for the frontend.
 * All webchat authentication endpoints are prefixed with /auth/webchat/
 * for better organization and consistency.
 * 
 * Updated endpoints:
 * - AUTHENTICATE: Now uses /auth/webchat/authenticate (was /web-chat/auth)
 * 
 * Other endpoints still use /web-chat/ prefix for messaging and media operations.
 */

// Chatbox-specific API endpoints (updated to match backend web_chat endpoints)
export const CHATBOX_ENDPOINTS = {
  // Authentication
  AUTHENTICATE: (tenantSlug: string) => `/auth/webchat/authenticate`,
  
  // Messaging
  SEND_MESSAGE: (tenantSlug: string) => `/web-chat/send-message`,
  FETCH_MESSAGES: (tenantSlug: string, userId: string) => `/web-chat/user/${userId}/messages`,
  
  // Media
  UPLOAD_MEDIA: (tenantSlug: string) => `/web-chat/upload-media`,
  UPDATE_MEDIA_CAPTION: (tenantSlug: string, mediaId: string) => `/web-chat/media/${mediaId}/caption`,
  DELETE_MEDIA: (tenantSlug: string, mediaId: string) => `/web-chat/media/${mediaId}`,
  GET_MEDIA_RESTRICTIONS: (tenantSlug: string) => `/web-chat/media/restrictions`,
  
  // Handoff
  REQUEST_HANDOFF: (tenantSlug: string) => `/web_chat/handoff/request`,
  GET_HANDOFF_STATUS: (tenantSlug: string, userId: string) => `/web_chat/handoff/${userId}/status`,
  CANCEL_HANDOFF: (tenantSlug: string, userId: string) => `/web_chat/handoff/${userId}/cancel`,
  
  // User management
  GET_USER_INFO: (tenantSlug: string, userId: string) => `/web_chat/users/${userId}`,
  UPDATE_USER_INFO: (tenantSlug: string, userId: string) => `/web_chat/users/${userId}`,
} as const;

export type ChatboxEndpoint = 
  | ReturnType<typeof CHATBOX_ENDPOINTS.AUTHENTICATE>
  | ReturnType<typeof CHATBOX_ENDPOINTS.SEND_MESSAGE>
  | ReturnType<typeof CHATBOX_ENDPOINTS.FETCH_MESSAGES>
  | ReturnType<typeof CHATBOX_ENDPOINTS.UPLOAD_MEDIA>
  | ReturnType<typeof CHATBOX_ENDPOINTS.UPDATE_MEDIA_CAPTION>
  | ReturnType<typeof CHATBOX_ENDPOINTS.DELETE_MEDIA>
  | ReturnType<typeof CHATBOX_ENDPOINTS.GET_MEDIA_RESTRICTIONS>
  | ReturnType<typeof CHATBOX_ENDPOINTS.REQUEST_HANDOFF>
  | ReturnType<typeof CHATBOX_ENDPOINTS.GET_HANDOFF_STATUS>
  | ReturnType<typeof CHATBOX_ENDPOINTS.CANCEL_HANDOFF>
  | ReturnType<typeof CHATBOX_ENDPOINTS.GET_USER_INFO>
  | ReturnType<typeof CHATBOX_ENDPOINTS.UPDATE_USER_INFO>;


