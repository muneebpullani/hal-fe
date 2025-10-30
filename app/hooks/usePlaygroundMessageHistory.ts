/**
 * Playground Message History Hook
 * 
 * This hook handles message history fetching for playground using session_id based retrieval.
 * It fetches messages for a specific playground session.
 */

import { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import { fetchPlaygroundSessionHistory, type MessageHistoryParams, type MessageHistoryResponse } from '~/lib/api/messageHistory';

interface UsePlaygroundMessageHistoryProps {
  sessionId: string | null;
  params?: { limit?: number; offset?: number };
  enabled?: boolean;
}

export function usePlaygroundMessageHistory({
  sessionId,
  params = {},
  enabled = true
}: UsePlaygroundMessageHistoryProps) {
  
  // Fetch message history using session_id
  const queryResult = useQuery({
    queryKey: ['playgroundMessageHistory', sessionId, params.limit, params.offset],
    queryFn: () => fetchPlaygroundSessionHistory(sessionId!, params),
    enabled: enabled && !!sessionId,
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
      metadata: msg.metadata,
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
    
    // Session info
    sessionId,
    
    // Pagination
    pagination: queryResult.data?.pagination,
    
    // Actions
    refetch: queryResult.refetch,
    
    // Status
    isReady: !queryResult.isLoading && !!sessionId,
    isEmpty: !queryResult.isLoading && transformedMessages.length === 0,
  };
}







