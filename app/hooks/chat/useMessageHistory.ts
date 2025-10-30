import { useQuery } from '@tanstack/react-query';
import { fetchChatHistory } from '~/lib/api/client';

interface MessageHistoryParams {
  skip?: number;
  limit?: number;
  include_logs?: boolean;
}

interface MessageHistoryResponse {
  chat_id: string;
  history: Array<{
    item_type: 'message' | 'log';
    message_id?: string;
    log_id?: string;
    event?: string;
    timestamp: number | { sent: number; delivered?: number; read?: number };
    from?: {
      source: string;
      actor_id: string;
      name: string;
    };
    content?: {
      type: string;
      text?: string;
      image?: any;
      file?: any;
      audio?: any;
    };
    visible_in_chat?: boolean;
    message?: string;
    meta?: any;
  }>;
  meta: {
    total_count: number;
    skip: number;
    limit: number;
    includes_logs: boolean;
  };
}

export function useMessageHistory(
  chatId: string | null,
  params: MessageHistoryParams = {}
) {
  const {
    skip = 0,
    limit = 30,
    include_logs = true
  } = params;

  return useQuery<MessageHistoryResponse, Error>({
    queryKey: ['messageHistory', chatId, skip, limit, include_logs],
    queryFn: async () => {
      if (!chatId) {
        throw new Error('Chat ID is required');
      }
      
      try {
        const response = await fetchChatHistory(chatId, {
          skip,
          limit,
          include_logs
        });
        
        // Ensure the response has the expected structure
        if (!response.history) {
          return {
            chat_id: chatId,
            history: [],
            meta: {
              total_count: 0,
              skip,
              limit,
              includes_logs: include_logs
            }
          };
        }
        
        return response;
      } catch (error) {
        console.error('Failed to fetch chat history:', error);
        throw error;
      }
    },
    enabled: !!chatId,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
    retry: 2,
  });
}

export function useInfiniteMessageHistory(
  chatId: string | null,
  params: Omit<MessageHistoryParams, 'skip'> = {}
) {
  const {
    limit = 30,
    include_logs = true
  } = params;

  return useQuery<MessageHistoryResponse, Error>({
    queryKey: ['messageHistory', chatId, 'infinite', limit, include_logs],
    queryFn: async ({ pageParam = 0 }) => {
      if (!chatId) {
        throw new Error('Chat ID is required');
      }
      
      return await fetchChatHistory(chatId, {
        skip: pageParam,
        limit,
        include_logs
      });
    },
    enabled: !!chatId,
    staleTime: 30000,
    refetchOnWindowFocus: false,
  });
}
