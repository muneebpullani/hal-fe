/**
 * Message History Component
 * 
 * A reusable component for displaying message history with support for:
 * - Chat ID based retrieval (primary)
 * - Session ID based retrieval (secondary) 
 * - User ID based retrieval (all platforms)
 * - Pagination and infinite loading
 * - Platform-specific styling
 */

import React, { useState, useCallback, useMemo } from 'react';
import { usePaginatedMessageHistory, useChatIdGenerator, Message } from '~/hooks/useMessageHistory';
import { Button } from '~/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Badge } from '~/components/ui/badge';
import { Loader2, MessageSquare, User, Calendar, Clock } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface MessageHistoryProps {
  type: 'chatId' | 'sessionId' | 'userId';
  identifier: string | null;
  title?: string;
  showPlatform?: boolean;
  showUserInfo?: boolean;
  showSessionInfo?: boolean;
  limit?: number;
  includeLogs?: boolean;
  platformFilter?: string[];
  className?: string;
  onMessageClick?: (message: Message) => void;
}

export const MessageHistory: React.FC<MessageHistoryProps> = ({
  type,
  identifier,
  title,
  showPlatform = true,
  showUserInfo = true,
  showSessionInfo = true,
  limit = 50,
  includeLogs = false,
  platformFilter,
  className = '',
  onMessageClick,
}) => {
  const { generateChatId, parseChatId, getPlatformFromChatId } = useChatIdGenerator();
  
  const {
    messages,
    hasMore,
    isLoadingMore,
    loadMore,
    isLoading,
    error,
    reset,
  } = usePaginatedMessageHistory(type, identifier, {
    limit,
    includeLogs,
    platformFilter,
  });

  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);

  const handleMessageClick = useCallback((message: Message) => {
    setSelectedMessage(message);
    onMessageClick?.(message);
  }, [onMessageClick]);

  const handleLoadMore = useCallback(() => {
    loadMore();
  }, [loadMore]);

  const handleReset = useCallback(() => {
    reset();
  }, [reset]);

  const getPlatformBadgeColor = useCallback((platform: string) => {
    switch (platform.toLowerCase()) {
      case 'web_chat':
      case 'webchat':
        return 'bg-blue-100 text-blue-800';
      case 'playground':
        return 'bg-purple-100 text-purple-800';
      case 'whatsapp':
        return 'bg-green-100 text-green-800';
      case 'instagram':
        return 'bg-pink-100 text-pink-800';
      case 'terminal':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }, []);

  const getSenderBadgeColor = useCallback((senderSource: string) => {
    switch (senderSource.toLowerCase()) {
      case 'user':
      case 'web_chat':
      case 'terminal':
        return 'bg-blue-100 text-blue-800';
      case 'ai_agent':
        return 'bg-purple-100 text-purple-800';
      case 'human_agent':
        return 'bg-green-100 text-green-800';
      case 'system':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  }, []);

  const formatMessageContent = useCallback((message: Message) => {
    if (message.content.type === 'text' && message.content.text?.body) {
      return message.content.text.body;
    }
    return `[${message.content.type}]`;
  }, []);

  const formatTimestamp = useCallback((timestamp: number) => {
    return formatDistanceToNow(new Date(timestamp * 1000), { addSuffix: true });
  }, []);

  const chatInfo = useMemo(() => {
    if (!identifier) return null;
    
    if (type === 'chatId') {
      const parsed = parseChatId(identifier);
      return {
        platform: parsed.platform,
        userId: parsed.userId,
        chatId: identifier,
      };
    }
    
    return {
      platform: 'unknown',
      userId: 'unknown',
      chatId: identifier,
    };
  }, [identifier, type, parseChatId]);

  if (isLoading && messages.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            {title || `Message History (${type})`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span className="ml-2">Loading messages...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            {title || `Message History (${type})`}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">Failed to load messages</p>
            <Button onClick={handleReset} variant="outline">
              Try Again
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            {title || `Message History (${type})`}
          </div>
          {chatInfo && (
            <div className="flex items-center gap-2">
              {showPlatform && (
                <Badge className={getPlatformBadgeColor(chatInfo.platform)}>
                  {chatInfo.platform}
                </Badge>
              )}
              <Badge variant="outline">
                {messages.length} messages
              </Badge>
            </div>
          )}
        </CardTitle>
        {chatInfo && showUserInfo && (
          <div className="text-sm text-gray-600">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <User className="h-4 w-4" />
                User: {chatInfo.userId}
              </span>
              <span className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Chat: {chatInfo.chatId}
              </span>
            </div>
          </div>
        )}
      </CardHeader>
      
      <CardContent>
        {messages.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No messages found
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.message_id}
                className={`p-4 rounded-lg border cursor-pointer transition-colors hover:bg-gray-50 ${
                  selectedMessage?.message_id === message.message_id ? 'bg-blue-50 border-blue-200' : ''
                }`}
                onClick={() => handleMessageClick(message)}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <Badge className={getSenderBadgeColor(message.sender.source)}>
                      {message.sender.source}
                    </Badge>
                    {showPlatform && (
                      <Badge variant="outline" className={getPlatformBadgeColor(message.platform)}>
                        {message.platform}
                      </Badge>
                    )}
                    {showSessionInfo && message.session_id && (
                      <Badge variant="outline" className="text-xs">
                        Session: {message.session_id.slice(-8)}
                      </Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Clock className="h-4 w-4" />
                    {formatTimestamp(message.timestamp.sent)}
                  </div>
                </div>
                
                <div className="text-gray-800">
                  {formatMessageContent(message)}
                </div>
                
                {message.sender.name && (
                  <div className="text-sm text-gray-600 mt-1">
                    From: {message.sender.name}
                  </div>
                )}
                
                {message.metadata && Object.keys(message.metadata).length > 0 && (
                  <details className="mt-2">
                    <summary className="text-sm text-gray-500 cursor-pointer">
                      Metadata ({Object.keys(message.metadata).length} fields)
                    </summary>
                    <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-auto">
                      {JSON.stringify(message.metadata, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            ))}
            
            {hasMore && (
              <div className="text-center pt-4">
                <Button
                  onClick={handleLoadMore}
                  disabled={isLoadingMore}
                  variant="outline"
                  className="w-full"
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Loading more...
                    </>
                  ) : (
                    'Load More Messages'
                  )}
                </Button>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default MessageHistory;
