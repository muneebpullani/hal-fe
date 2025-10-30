// API types for chatbox functionality
export interface MediaFile {
  id: string;
  filename: string;
  size: number;
  type: 'image' | 'video' | 'audio' | 'document';
  mime_type: string;
  preview_url?: string;
  download_url?: string;
  caption?: string;
  processing_status: 'uploading' | 'uploaded' | 'processing' | 'ready' | 'error';
  upload_progress?: number;
}

export interface UploadMediaRequest {
  file: File;
  user_id: string;
  quality: 'auto' | 'high' | 'medium' | 'low';
}

export interface UploadMediaResponse {
  success: boolean;
  media_id: string;
  file_info: {
    filename: string;
    size: number;
    type: string;
    mime_type: string;
  };
  preview_url: string;
  download_url: string;
}

export interface UpdateMediaCaptionRequest {
  media_id: string;
  caption: string;
}

export interface DeleteMediaRequest {
  media_id: string;
}

// Authentication types
export interface AuthenticateUserRequest {
  authType: 'guest' | 'registered';
  userIdentifier?: string;
  session_id: string;
}

export interface AuthenticateUserResponse {
  status: 'success' | 'error';
  message: string;
  data?: {
    firebase_custom_token: string;
    tenant_info: {
      tenant_id: string;
      tenant_name: string;
    };
    contact_info: {
      contact_id: string;
      user_id: string;
    };
  };
}

// Messaging types
export interface WebChatMessage {
  chatbox_id: string;
  session_id?: string;
  message: string;
  user_name: string;
  user_type: 'guest' | 'registered';
  browser_info: {
    userAgent: string;
    language: string;
    platform: string;
    cookieEnabled: boolean;
    onLine: boolean;
    timestamp: number;
  };
  referrer: string;
  fcm_token?: string;
  device_info: {
    userAgent: string;
    language: string;
    platform: string;
    screenWidth: number;
    screenHeight: number;
    timezone: string;
    timestamp: number;
    deviceType: string;
  };
  media_id?: string;
  media_caption?: string;
}

export interface SendMessageResponse {
  success?: boolean;
  status?: string;
  message_id?: string;
  timestamp?: string;
  session_id?: string;
  user_id?: string;
}
