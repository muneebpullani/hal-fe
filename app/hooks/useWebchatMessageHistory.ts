/**
 * Webchat Message History Hook
 * 
 * This hook handles message history fetching for webchat using chat_id based retrieval.
 * It fetches ALL messages for a user on the webchat platform (conversation continuity).
 */

import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchMessageHistoryByChatId, generateChatId, type MessageHistoryParams, type MessageHistoryResponse } from '~/lib/api/messageHistory';

interface UseWebchatMessageHistoryProps {
  userId: string | null;
  platform?: string;
  params?: MessageHistoryParams;
  enabled?: boolean;
}

export function useWebchatMessageHistory({
  userId,
  platform = 'web_chat',
  params = {},
  enabled = true
}: UseWebchatMessageHistoryProps) {
  const [chatId, setChatId] = useState<string | null>(null);
  
  // Generate chat_id when userId is available
  useEffect(() => {
    if (userId) {
      const generatedChatId = generateChatId(platform, userId);
      setChatId(generatedChatId);
      console.log(`🔗 Generated webchat chat_id: ${generatedChatId} for user: ${userId}`);
    } else {
      setChatId(null);
    }
  }, [userId, platform]);

  // Fetch message history using chat_id
  const queryResult = useQuery({
    queryKey: ['webchatMessageHistory', chatId, params.limit, params.offset, params.include_logs],
    queryFn: () => fetchMessageHistoryByChatId(chatId!, params),
    enabled: enabled && !!chatId,
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
    retry: 2,
  });

  // Transform messages to chat format
  const transformMessages = useCallback((messages: any[]) => {
    return messages.map(msg => ({
      id: msg.message_id,
      text: msg.content?.text?.body || msg.content?.body || '',
      type: msg.sender?.source === 'ai_agent' ? 'ai' : 'user',
      timestamp: msg.timestamp?.sent || msg.created_at,
      status: msg.timestamp?.read ? 'read' : msg.timestamp?.delivered ? 'delivered' : 'sent',
      sender: msg.sender?.name || msg.sender?.id,
      platform: msg.platform,
      session_id: msg.session_id,
    }));
  }, []);

  const transformedMessages = queryResult.data?.messages ? transformMessages(queryResult.data.messages) : [];

  return {
    // Query state
    isLoading: queryResult.isLoading,
    error: queryResult.error,
    isError: queryResult.isError,
    
    // Data
    messages: transformedMessages,
    rawMessages: queryResult.data?.messages || [],
    totalCount: queryResult.data?.total_count || 0,
    hasMore: queryResult.data?.has_more || false,
    
    // Chat info
    chatId,
    userId,
    platform,
    
    // Pagination
    pagination: queryResult.data?.pagination,
    
    // Actions
    refetch: queryResult.refetch,
    
    // Status
    isReady: !queryResult.isLoading && !!chatId,
    isEmpty: !queryResult.isLoading && transformedMessages.length === 0,
  };
}







