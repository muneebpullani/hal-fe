import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { fetchWebChatMessageHistory, type WebChatMessageHistoryParams, type WebChatMessage } from '~/lib/api/services/webchat';

export function useWebChatMessageHistory(params: WebChatMessageHistoryParams) {
  return useQuery({
    queryKey: ['webchat-message-history', params],
    queryFn: () => fetchWebChatMessageHistory(params),
    enabled: !!params.user_id,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
  });
}

export function useInfiniteWebChatMessageHistory(params: Omit<WebChatMessageHistoryParams, 'offset'>) {
  return useInfiniteQuery({
    queryKey: ['webchat-message-history-infinite', params],
    queryFn: ({ pageParam = 0 }) => 
      fetchWebChatMessageHistory({
        ...params,
        offset: pageParam * (params.limit || 50)
      }),
    getNextPageParam: (lastPage, allPages) => {
      const { pagination } = lastPage.data;
      return pagination.has_more ? allPages.length : undefined;
    },
    enabled: !!params.user_id,
    staleTime: 30000,
    refetchOnWindowFocus: false,
  });
}

export function useWebChatSession(sessionId: string) {
  return useQuery({
    queryKey: ['webchat-session', sessionId],
    queryFn: () => fetchWebChatSession(sessionId),
    enabled: !!sessionId,
    staleTime: 60000, // 1 minute
  });
}

export function useWebChatStats() {
  return useQuery({
    queryKey: ['webchat-stats'],
    queryFn: () => fetchWebChatStats(),
    staleTime: 300000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

export function useWebChatUsers(tenantId?: string) {
  return useQuery({
    queryKey: ['webchat-users', tenantId],
    queryFn: () => fetchWebChatUsers(tenantId),
    staleTime: 300000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}

// Helper function to format webchat messages for display
export function formatWebChatMessage(message: WebChatMessage) {
  return {
    id: message.message_id,
    content: message.content,
    sender: {
      id: message.sender.id,
      name: message.sender.name,
      source: message.sender.source,
      isUser: message.sender.source === 'web_chat',
      isAI: message.sender.source === 'ai_agent',
      isHuman: message.sender.source === 'human_agent'
    },
    timestamp: message.timestamp.sent,
    platform: message.platform,
    responseTime: message.response_time,
    reactions: message.reactions,
    metadata: message.metadata
  };
}

// Helper function to get sender info for webchat messages
export function getWebChatSenderInfo(message: WebChatMessage) {
  const { sender } = message;
  
  return {
    name: sender.name,
    isUser: sender.source === 'web_chat',
    isAI: sender.source === 'ai_agent',
    isHuman: sender.source === 'human_agent',
    source: sender.source,
    id: sender.id
  };
}






