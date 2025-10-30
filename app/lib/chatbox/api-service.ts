// API service functions for chatbox functionality
import axios from 'axios';
import { apiClient } from '~/lib/api/client';
import { CHATBOX_ENDPOINTS } from '~/lib/api/endpoints/chatbox';
import type { 
  UploadMediaRequest, 
  UploadMediaResponse, 
  UpdateMediaCaptionRequest, 
  DeleteMediaRequest, 
  WebChatMessage, 
  SendMessageResponse, 
  AuthenticateUserRequest, 
  AuthenticateUserResponse 
} from "~/types/chatbox/api";

// Authentication and messaging functions
export async function authenticateUser(tenantSlug: string, request: AuthenticateUserRequest): Promise<AuthenticateUserResponse> {
  try {
    // Include tenant_slug in the request body (matching hal-chatbox approach)
    const requestData = {
      ...request,
      tenant_slug: tenantSlug
    };
    
    // Use direct axios call for webchat authentication (no auth headers needed)
    const baseURL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000';
    const response = await axios.post<AuthenticateUserResponse>(
      `${baseURL}${CHATBOX_ENDPOINTS.AUTHENTICATE(tenantSlug)}`,
      requestData,
      {
        headers: {
          'Content-Type': 'application/json',
        },
        timeout: 30000, // Increased from 10s to 30s for better reliability
      }
    );
    return response.data;
  } catch (error) {
    console.error('Authentication error:', error);
    throw error;
  }
}

export async function sendMessage(messageData: any, firebaseIdToken?: string): Promise<SendMessageResponse> {
  try {
        // Create a custom axios instance for webchat requests with Firebase auth
        const baseURL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000';
        const webchatClient = axios.create({
          baseURL: baseURL,
      timeout: 30000, // Increased from 10s to 30s for better reliability
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add Firebase ID token to headers if provided
    if (firebaseIdToken) {
      webchatClient.defaults.headers.common['Authorization'] = `Bearer ${firebaseIdToken}`;
    }

    // Debug: Log the exact payload being sent
    console.log('🚀 Sending message to backend:', {
      url: CHATBOX_ENDPOINTS.SEND_MESSAGE('web-chat'),
      payload: { message_data: messageData },
      headers: webchatClient.defaults.headers
    });

    // Log each field individually to identify missing fields
    console.log('📋 Payload field validation:');
    Object.entries(messageData).forEach(([key, value]) => {
      console.log(`  ${key}: ${value === null ? 'NULL' : value === undefined ? 'UNDEFINED' : typeof value === 'object' ? JSON.stringify(value) : value}`);
    });

    const response = await webchatClient.post<SendMessageResponse>(
      CHATBOX_ENDPOINTS.SEND_MESSAGE('web-chat'), // Backend doesn't use chatbox_id in URL
      { message_data: messageData } // Backend expects message_data wrapper
    );
    
    console.log('✅ API Response received:', {
      status: response.status,
      statusText: response.statusText,
      data: response.data,
      headers: response.headers
    });
    
    return response.data;
  } catch (error: any) {
    console.error('Send message error:', error);
    
    // Log detailed error information for debugging
    if (error.response) {
      console.error('Error response status:', error.response.status);
      console.error('Error response data:', error.response.data);
      console.error('Error response headers:', error.response.headers);
      
      // Log validation errors in detail
      if (error.response.data?.detail && Array.isArray(error.response.data.detail)) {
        console.error('Validation errors:');
        error.response.data.detail.forEach((err: any, index: number) => {
          console.error(`  ${index + 1}. ${err.loc?.join('.')}: ${err.msg} (type: ${err.type})`);
        });
      }
    } else if (error.request) {
      console.error('Error request:', error.request);
    } else {
      console.error('Error message:', error.message);
    }
    
    throw error;
  }
}

export async function fetchUserMessages(params: {
  tenantSlug: string;
  userId: string;
  limit?: number;
  offset?: number;
  includeAiResponses?: boolean;
  includeHumanResponses?: boolean;
}): Promise<any> {
  try {
    const queryParams = new URLSearchParams();
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.offset) queryParams.append('offset', params.offset.toString());
    if (params.includeAiResponses !== undefined) queryParams.append('include_ai_responses', params.includeAiResponses.toString());
    if (params.includeHumanResponses !== undefined) queryParams.append('include_human_responses', params.includeHumanResponses.toString());
    
    const response = await apiClient.get(
      `${CHATBOX_ENDPOINTS.FETCH_MESSAGES(params.tenantSlug, params.userId)}?${queryParams.toString()}`
    );
    return response;
  } catch (error) {
    console.error('Fetch messages error:', error);
    throw error;
  }
}

// Media functions
export async function uploadMedia(request: UploadMediaRequest, tenantSlug?: string): Promise<UploadMediaResponse> {
  try {
    const formData = new FormData();
    formData.append('file', request.file);
    formData.append('user_id', request.user_id);
    formData.append('quality', request.quality);
    
    const response = await apiClient.post<UploadMediaResponse>(
      CHATBOX_ENDPOINTS.UPLOAD_MEDIA(tenantSlug || 'tenant'), // Use actual tenant slug
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      }
    );
    return response;
  } catch (error) {
    console.error('Upload media error:', error);
    throw error;
  }
}

export async function updateMediaCaption(request: UpdateMediaCaptionRequest, tenantSlug?: string): Promise<void> {
  try {
    await apiClient.patch(
      CHATBOX_ENDPOINTS.UPDATE_MEDIA_CAPTION(tenantSlug || 'tenant', request.media_id), // Use actual tenant slug
      { caption: request.caption }
    );
  } catch (error) {
    console.error('Update media caption error:', error);
    throw error;
  }
}

export async function deleteMedia(request: DeleteMediaRequest, tenantSlug?: string): Promise<void> {
  try {
    await apiClient.delete(
      CHATBOX_ENDPOINTS.DELETE_MEDIA(tenantSlug || 'tenant', request.media_id) // Use actual tenant slug
    );
  } catch (error) {
    console.error('Delete media error:', error);
    throw error;
  }
}

export function validateMediaFile(file: File): { isValid: boolean; error?: string } {
  const maxSize = 50 * 1024 * 1024; // 50MB
  const allowedTypes = ['image/', 'video/', 'audio/', 'application/pdf', 'text/'];
  
  if (file.size > maxSize) {
    return { isValid: false, error: 'File size exceeds 50MB limit' };
  }
  
  const isValidType = allowedTypes.some(type => file.type.startsWith(type));
  if (!isValidType) {
    return { isValid: false, error: 'File type not supported' };
  }
  
  return { isValid: true };
}

// Handoff functions
export async function requestHandoff(params: {
  tenantSlug: string;
  userId: string;
  reason?: string;
  priority?: 'low' | 'medium' | 'high';
}): Promise<any> {
  try {
    const response = await apiClient.post(
      CHATBOX_ENDPOINTS.REQUEST_HANDOFF(params.tenantSlug),
      {
        user_id: params.userId,
        reason: params.reason,
        priority: params.priority,
      }
    );
    return response;
  } catch (error) {
    console.error('Request handoff error:', error);
    throw error;
  }
}

export async function getHandoffStatus(params: {
  tenantSlug: string;
  userId: string;
}): Promise<any> {
  try {
    const response = await apiClient.get(
      CHATBOX_ENDPOINTS.GET_HANDOFF_STATUS(params.tenantSlug, params.userId)
    );
    return response;
  } catch (error) {
    console.error('Get handoff status error:', error);
    throw error;
  }
}

export async function cancelHandoff(params: {
  tenantSlug: string;
  userId: string;
}): Promise<any> {
  try {
    const response = await apiClient.post(
      CHATBOX_ENDPOINTS.CANCEL_HANDOFF(params.tenantSlug, params.userId)
    );
    return response;
  } catch (error) {
    console.error('Cancel handoff error:', error);
    throw error;
  }
}

// Session and browser utilities
export function generateSessionId(): string {
  return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

export function getSessionId(): string | null {
  return localStorage.getItem('chatbox_session_id');
}

export function setSessionId(sessionId: string): void {
  localStorage.setItem('chatbox_session_id', sessionId);
}

export function getBrowserInfo() {
  return {
    userAgent: navigator.userAgent,
    language: navigator.language,
    platform: navigator.platform,
    cookieEnabled: navigator.cookieEnabled,
    onLine: navigator.onLine,
    timestamp: Date.now(),
  };
}
