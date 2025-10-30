/**
 * Message History Hooks
 * 
 * Frontend hooks for message history supporting:
 * - Chat ID based retrieval (primary)
 * - Session ID based retrieval (secondary)
 * - User ID based retrieval (all platforms)
 */

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useCallback } from 'react';

// Types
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

export interface UserChatsResponse {
  user_id: string;
  chats: ChatSummary[];
  total_chats: number;
}

// API Functions
const fetchMessageHistoryByChatId = async (
  chatId: string,
  params: {
    limit?: number;
    offset?: number;
    include_logs?: boolean;
  } = {}
): Promise<MessageHistoryResponse> => {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.offset) searchParams.set('offset', params.offset.toString());
  if (params.include_logs !== undefined) searchParams.set('include_logs', params.include_logs.toString());

  const url = `/api/messages/history/by-chat-id/${chatId}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch message history for chat ${chatId}`);
  }
  
  return response.json();
};

const fetchMessageHistoryBySessionId = async (
  sessionId: string,
  params: {
    limit?: number;
    offset?: number;
    include_logs?: boolean;
  } = {}
): Promise<MessageHistoryResponse> => {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.offset) searchParams.set('offset', params.offset.toString());
  if (params.include_logs !== undefined) searchParams.set('include_logs', params.include_logs.toString());

  const url = `/api/messages/history/by-session-id/${sessionId}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch message history for session ${sessionId}`);
  }
  
  return response.json();
};

const fetchMessageHistoryByUserId = async (
  userId: string,
  params: {
    limit?: number;
    offset?: number;
    platform_filter?: string[];
    include_logs?: boolean;
  } = {}
): Promise<MessageHistoryResponse> => {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.offset) searchParams.set('offset', params.offset.toString());
  if (params.include_logs !== undefined) searchParams.set('include_logs', params.include_logs.toString());
  if (params.platform_filter) {
    params.platform_filter.forEach(platform => searchParams.append('platform_filter', platform));
  }

  const url = `/api/messages/history/by-user-id/${userId}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch message history for user ${userId}`);
  }
  
  return response.json();
};

const fetchUserChatsSummary = async (userId: string): Promise<UserChatsResponse> => {
  const response = await fetch(`/api/messages/user/${userId}/chats-summary`);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch user chats summary for ${userId}`);
  }
  
  return response.json();
};

const fetchPlaygroundSessionHistory = async (
  playgroundSessionId: string,
  params: {
    limit?: number;
    offset?: number;
  } = {}
): Promise<MessageHistoryResponse> => {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.offset) searchParams.set('offset', params.offset.toString());

  const url = `/api/playground/sessions/${playgroundSessionId}/history${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch playground session history for ${playgroundSessionId}`);
  }
  
  return response.json();
};

const fetchPlaygroundUserHistory = async (
  userId: string,
  params: {
    limit?: number;
    offset?: number;
  } = {}
): Promise<MessageHistoryResponse> => {
  const searchParams = new URLSearchParams();
  if (params.limit) searchParams.set('limit', params.limit.toString());
  if (params.offset) searchParams.set('offset', params.offset.toString());

  const url = `/api/playground/user/${userId}/history${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
  const response = await fetch(url);
  
  if (!response.ok) {
    throw new Error(`Failed to fetch playground user history for ${userId}`);
  }
  
  return response.json();
};

// Hooks

/**
 * Hook for fetching message history by chat ID (primary method)
 */
export const useMessageHistoryByChatId = (
  chatId: string | null,
  params: {
    limit?: number;
    offset?: number;
    include_logs?: boolean;
  } = {}
) => {
  return useQuery({
    queryKey: ['messageHistory', 'chatId', chatId, params.limit, params.offset, params.include_logs],
    queryFn: () => fetchMessageHistoryByChatId(chatId!, params),
    enabled: !!chatId,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
    retry: 2,
  });
};

/**
 * Hook for fetching message history by session ID (secondary method)
 */
export const useMessageHistoryBySessionId = (
  sessionId: string | null,
  params: {
    limit?: number;
    offset?: number;
    include_logs?: boolean;
  } = {}
) => {
  return useQuery({
    queryKey: ['messageHistory', 'sessionId', sessionId, params.limit, params.offset, params.include_logs],
    queryFn: () => fetchMessageHistoryBySessionId(sessionId!, params),
    enabled: !!sessionId,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
    retry: 2,
  });
};

/**
 * Hook for fetching message history by user ID (all platforms)
 */
export const useMessageHistoryByUserId = (
  userId: string | null,
  params: {
    limit?: number;
    offset?: number;
    platform_filter?: string[];
    include_logs?: boolean;
  } = {}
) => {
  return useQuery({
    queryKey: ['messageHistory', 'userId', userId, params.limit, params.offset, params.platform_filter, params.include_logs],
    queryFn: () => fetchMessageHistoryByUserId(userId!, params),
    enabled: !!userId,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
    retry: 2,
  });
};

/**
 * Hook for fetching user chats summary
 */
export const useUserChatsSummary = (userId: string | null) => {
  return useQuery({
    queryKey: ['userChatsSummary', userId],
    queryFn: () => fetchUserChatsSummary(userId!),
    enabled: !!userId,
    staleTime: 60000, // 1 minute
    refetchOnWindowFocus: false,
    retry: 2,
  });
};

/**
 * Hook for fetching playground session history
 */
export const usePlaygroundSessionHistory = (
  playgroundSessionId: string | null,
  params: {
    limit?: number;
    offset?: number;
  } = {}
) => {
  return useQuery({
    queryKey: ['playgroundSessionHistory', playgroundSessionId, params.limit, params.offset],
    queryFn: () => fetchPlaygroundSessionHistory(playgroundSessionId!, params),
    enabled: !!playgroundSessionId,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
    retry: 2,
  });
};

/**
 * Hook for fetching playground user history
 */
export const usePlaygroundUserHistory = (
  userId: string | null,
  params: {
    limit?: number;
    offset?: number;
  } = {}
) => {
  return useQuery({
    queryKey: ['playgroundUserHistory', userId, params.limit, params.offset],
    queryFn: () => fetchPlaygroundUserHistory(userId!, params),
    enabled: !!userId,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
    retry: 2,
  });
};

/**
 * Hook for paginated message history with automatic loading
 */
export const usePaginatedMessageHistory = (
  type: 'chatId' | 'sessionId' | 'userId',
  identifier: string | null,
  params: {
    limit?: number;
    include_logs?: boolean;
    platform_filter?: string[];
  } = {}
) => {
  const [offset, setOffset] = useState(0);
  const [allMessages, setAllMessages] = useState<Message[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const queryParams = {
    limit: params.limit || 50,
    offset,
    include_logs: params.include_logs,
    platform_filter: params.platform_filter,
  };

  const queryResult = useQuery({
    queryKey: ['paginatedMessageHistory', type, identifier, queryParams],
    queryFn: async () => {
      switch (type) {
        case 'chatId':
          return fetchMessageHistoryByChatId(identifier!, queryParams);
        case 'sessionId':
          return fetchMessageHistoryBySessionId(identifier!, queryParams);
        case 'userId':
          return fetchMessageHistoryByUserId(identifier!, queryParams);
        default:
          throw new Error(`Invalid type: ${type}`);
      }
    },
    enabled: !!identifier,
    staleTime: 30000,
    refetchOnWindowFocus: false,
    retry: 2,
  });

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoadingMore || !queryResult.data) return;

    setIsLoadingMore(true);
    try {
      const nextOffset = offset + (params.limit || 50);
      const nextParams = { ...queryParams, offset: nextOffset };
      
      let nextData: MessageHistoryResponse;
      switch (type) {
        case 'chatId':
          nextData = await fetchMessageHistoryByChatId(identifier!, nextParams);
          break;
        case 'sessionId':
          nextData = await fetchMessageHistoryBySessionId(identifier!, nextParams);
          break;
        case 'userId':
          nextData = await fetchMessageHistoryByUserId(identifier!, nextParams);
          break;
        default:
          throw new Error(`Invalid type: ${type}`);
      }

      setAllMessages(prev => [...prev, ...nextData.messages]);
      setOffset(nextOffset);
      setHasMore(nextData.has_more);
    } catch (error) {
      console.error('Failed to load more messages:', error);
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, isLoadingMore, queryResult.data, offset, params.limit, type, identifier, queryParams]);

  const reset = useCallback(() => {
    setOffset(0);
    setAllMessages([]);
    setHasMore(true);
    setIsLoadingMore(false);
  }, []);

  // Update allMessages when queryResult changes
  React.useEffect(() => {
    if (queryResult.data && offset === 0) {
      setAllMessages(queryResult.data.messages);
      setHasMore(queryResult.data.has_more);
    }
  }, [queryResult.data, offset]);

  return {
    ...queryResult,
    messages: allMessages,
    hasMore,
    isLoadingMore,
    loadMore,
    reset,
  };
};

/**
 * Hook for chat ID generation utility
 */
export const useChatIdGenerator = () => {
  const generateChatId = useCallback((platform: string, userId: string): string => {
    // Clean platform name (remove underscores, convert to lowercase)
    const cleanPlatform = platform.toLowerCase().replace(/_/g, '');
    
    // Clean user_id (remove special characters that might cause issues)
    const cleanUserId = userId.replace(/ /g, '_').replace(/@/g, '_at_').replace(/\./g, '_dot_');
    
    // Generate chat_id
    return `${cleanPlatform}_${cleanUserId}`;
  }, []);

  const parseChatId = useCallback((chatId: string) => {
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
  }, []);

  const getPlatformFromChatId = useCallback((chatId: string): string => {
    return parseChatId(chatId).platform;
  }, [parseChatId]);

  const getUserIdFromChatId = useCallback((chatId: string): string => {
    return parseChatId(chatId).userId;
  }, [parseChatId]);

  const isPlaygroundChatId = useCallback((chatId: string): boolean => {
    const platform = getPlatformFromChatId(chatId);
    return platform === 'playground';
  }, [getPlatformFromChatId]);

  const isWebchatChatId = useCallback((chatId: string): boolean => {
    const platform = getPlatformFromChatId(chatId);
    return platform === 'webchat';
  }, [getPlatformFromChatId]);

  return {
    generateChatId,
    parseChatId,
    getPlatformFromChatId,
    getUserIdFromChatId,
    isPlaygroundChatId,
    isWebchatChatId,
  };
};

// Export types for use in components
export type {
  Message,
  MessageHistoryResponse,
  ChatSummary,
  UserChatsResponse,
};
