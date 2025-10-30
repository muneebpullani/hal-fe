/**
 * Frontend API Calls for Message History
 * 
 * This file provides the proper API calls for:
 * - Webchat: chat_id based history fetching (platform + user_id)
 * - Playground: session_id based history fetching
 * - Proper loading patterns and error handling
 */

// API Endpoints
export const MESSAGE_HISTORY_ENDPOINTS = {
  // Chat ID based (for webchat - gets ALL messages for user on platform)
  BY_CHAT_ID: (chatId: string) => `/api/messages/history/by-chat-id/${chatId}`,
  
  // Session ID based (for playground - gets messages for specific session)
  BY_SESSION_ID: (sessionId: string) => `/api/messages/history/by-session-id/${sessionId}`,
  
  // User ID based (gets ALL messages for user across ALL platforms)
  BY_USER_ID: (userId: string) => `/api/messages/history/by-user-id/${userId}`,
  
  // User chats summary
  USER_CHATS_SUMMARY: (userId: string) => `/api/messages/user/${userId}/chats-summary`,
  
  // Playground specific endpoints
  PLAYGROUND_SESSION_HISTORY: (sessionId: string) => `/api/playground/sessions/${sessionId}/history`,
  PLAYGROUND_USER_HISTORY: (userId: string) => `/api/playground/user/${userId}/history`,
};

// Types
export interface MessageHistoryParams {
  limit?: number;
  offset?: number;
  include_logs?: boolean;
  platform_filter?: string[];
}

export interface MessageHistoryResponse {
  messages: Message[];
  total_count: number;
  has_more: boolean;
  pagination: {
    limit: number;
    offset: number;
    next_offset?: number;
  };
}

export interface Message {
  message_id: string;
  chat_id: string;
  user_id: string;
  session_id?: string;
  platform: string;
  sender: {
    id: string;
    name?: string;
    source: string;
  };
  timestamp: {
    sent: number;
    delivered: boolean;
    read: boolean;
  };
  content: {
    type: string;
    text?: {
      body: string;
    };
  };
  metadata?: Record<string, any>;
  created_at: number;
  updated_at: number;
}

export interface UserChatsResponse {
  user_id: string;
  chats: ChatSummary[];
  total_chats: number;
}

export interface ChatSummary {
  chat_id: string;
  platform: string;
  message_count: number;
  last_message_at: number;
  first_message_at: number;
  last_message_content: string;
  session_ids: string[];
  sender_sources: string[];
}

// API Functions
export async function fetchMessageHistoryByChatId(
  chatId: string,
  params: MessageHistoryParams = {}
): Promise<MessageHistoryResponse> {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.offset) searchParams.set('offset', params.offset.toString());
  if (params.include_logs !== undefined) searchParams.set('include_logs', params.include_logs.toString());
  if (params.platform_filter) {
    params.platform_filter.forEach(platform => searchParams.append('platform_filter', platform));
  }

  const url = MESSAGE_HISTORY_ENDPOINTS.BY_CHAT_ID(chatId);
  const fullUrl = searchParams.toString() ? `${url}?${searchParams.toString()}` : url;
  
  const response = await fetch(fullUrl, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch message history for chat ${chatId}: ${response.statusText}`);
  }
  
  return response.json();
}

export async function fetchMessageHistoryBySessionId(
  sessionId: string,
  params: MessageHistoryParams = {}
): Promise<MessageHistoryResponse> {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.offset) searchParams.set('offset', params.offset.toString());
  if (params.include_logs !== undefined) searchParams.set('include_logs', params.include_logs.toString());
  if (params.platform_filter) {
    params.platform_filter.forEach(platform => searchParams.append('platform_filter', platform));
  }

  const url = MESSAGE_HISTORY_ENDPOINTS.BY_SESSION_ID(sessionId);
  const fullUrl = searchParams.toString() ? `${url}?${searchParams.toString()}` : url;
  
  const response = await fetch(fullUrl, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch message history for session ${sessionId}: ${response.statusText}`);
  }
  
  return response.json();
}

export async function fetchMessageHistoryByUserId(
  userId: string,
  params: MessageHistoryParams = {}
): Promise<MessageHistoryResponse> {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.offset) searchParams.set('offset', params.offset.toString());
  if (params.include_logs !== undefined) searchParams.set('include_logs', params.include_logs.toString());
  if (params.platform_filter) {
    params.platform_filter.forEach(platform => searchParams.append('platform_filter', platform));
  }

  const url = MESSAGE_HISTORY_ENDPOINTS.BY_USER_ID(userId);
  const fullUrl = searchParams.toString() ? `${url}?${searchParams.toString()}` : url;
  
  const response = await fetch(fullUrl, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch message history for user ${userId}: ${response.statusText}`);
  }
  
  return response.json();
}

export async function fetchUserChatsSummary(userId: string): Promise<UserChatsResponse> {
  const response = await fetch(MESSAGE_HISTORY_ENDPOINTS.USER_CHATS_SUMMARY(userId), {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch user chats summary for ${userId}: ${response.statusText}`);
  }
  
  return response.json();
}

export async function fetchPlaygroundSessionHistory(
  sessionId: string,
  params: { limit?: number; offset?: number } = {}
): Promise<MessageHistoryResponse> {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.offset) searchParams.set('offset', params.offset.toString());

  const url = MESSAGE_HISTORY_ENDPOINTS.PLAYGROUND_SESSION_HISTORY(sessionId);
  const fullUrl = searchParams.toString() ? `${url}?${searchParams.toString()}` : url;
  
  const response = await fetch(fullUrl, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch playground session history for ${sessionId}: ${response.statusText}`);
  }
  
  return response.json();
}

export async function fetchPlaygroundUserHistory(
  userId: string,
  params: { limit?: number; offset?: number } = {}
): Promise<MessageHistoryResponse> {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.offset) searchParams.set('offset', params.offset.toString());

  const url = MESSAGE_HISTORY_ENDPOINTS.PLAYGROUND_USER_HISTORY(userId);
  const fullUrl = searchParams.toString() ? `${url}?${searchParams.toString()}` : url;
  
  const response = await fetch(fullUrl, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });
  
  if (!response.ok) {
    throw new Error(`Failed to fetch playground user history for ${userId}: ${response.statusText}`);
  }
  
  return response.json();
}

// Utility Functions
export function generateChatId(platform: string, userId: string): string {
  // Clean platform name (remove underscores, convert to lowercase)
  const cleanPlatform = platform.toLowerCase().replace(/_/g, '');
  
  // Clean user_id (remove special characters that might cause issues)
  const cleanUserId = userId.replace(/ /g, '_').replace(/@/g, '_at_').replace(/\./g, '_dot_');
  
  // Generate chat_id
  return `${cleanPlatform}_${cleanUserId}`;
}

export function parseChatId(chatId: string) {
  if (!chatId.includes('_')) {
    return {
      platform: 'unknown',
      userId: chatId,
      originalChatId: chatId
    };
  }
  
  const parts = chatId.split('_', 1);
  if (parts.length === 2) {
    return {
      platform: parts[0],
      userId: parts[1],
      originalChatId: chatId
    };
  } else {
    return {
      platform: 'unknown',
      userId: chatId,
      originalChatId: chatId
    };
  }
}

export function getPlatformFromChatId(chatId: string): string {
  return parseChatId(chatId).platform;
}

export function getUserIdFromChatId(chatId: string): string {
  return parseChatId(chatId).userId;
}

// Export types for use in components
export type {
  MessageHistoryParams,
  MessageHistoryResponse,
  Message,
  UserChatsResponse,
  ChatSummary,
};







