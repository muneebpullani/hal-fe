import React, { useRef, useEffect } from 'react';
import { ScrollArea } from '~/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { Bot, User, MessageCircle } from 'lucide-react';
import { useWebChatMessageHistory, formatWebChatMessage, getWebChatSenderInfo } from '~/hooks/chat/useWebChatMessageHistory';
import type { WebChatMessage } from '~/lib/api/services/webchat';

interface WebChatMessageHistoryProps {
  userId: string;
  firebaseUid?: string;
  userType?: 'guest' | 'registered';
  limit?: number;
  className?: string;
}

export function WebChatMessageHistory({ 
  userId, 
  firebaseUid, 
  userType = 'guest', 
  limit = 50,
  className = ''
}: WebChatMessageHistoryProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  const { data, isLoading, error } = useWebChatMessageHistory({
    user_id: userId,
    firebase_uid: firebaseUid,
    user_type: userType,
    limit,
    include_ai_responses: true,
    include_human_responses: true
  });

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current && data?.data?.messages) {
      const scrollElement = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollElement) {
        scrollElement.scrollTop = scrollElement.scrollHeight;
      }
    }
  }, [data?.data?.messages]);

  const formatTimestamp = (timestamp: number) => {
    const date = new Date(timestamp * 1000);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getContactInitials = (senderName: string) => {
    if (!senderName) return 'U';
    return senderName
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className={`flex-1 overflow-hidden ${className}`}>
        <ScrollArea className="h-full">
          <div className="p-4 space-y-4">
            <div className="flex justify-center">
              <div className="text-muted-foreground text-sm">Loading message history...</div>
            </div>
          </div>
        </ScrollArea>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`flex-1 overflow-hidden ${className}`}>
        <ScrollArea className="h-full">
          <div className="p-4 space-y-4">
            <div className="flex justify-center">
              <div className="text-destructive text-sm">Failed to load message history</div>
            </div>
          </div>
        </ScrollArea>
      </div>
    );
  }

  if (!data?.data?.messages || data.data.messages.length === 0) {
    return (
      <div className={`flex-1 overflow-hidden ${className}`}>
        <ScrollArea className="h-full">
          <div className="p-4 space-y-4">
            <div className="flex justify-center">
              <div className="text-muted-foreground text-sm">No messages yet</div>
            </div>
          </div>
        </ScrollArea>
      </div>
    );
  }

  return (
    <div className={`flex-1 overflow-hidden ${className}`}>
      <ScrollArea ref={scrollAreaRef} className="h-full">
        <div className="p-4 space-y-4">
          {data.data.messages.map((message: WebChatMessage) => {
            const senderInfo = getWebChatSenderInfo(message);
            const timestamp = formatTimestamp(message.timestamp.sent);
            const messageText = message.content || 'No content';

            return (
              <div key={message.message_id} className={`flex ${senderInfo.isUser ? 'justify-start' : 'justify-end'}`}>
                {/* User messages on the left, with avatar on the left */}
                {senderInfo.isUser && (
                  <div className="max-w-[70%] flex items-start gap-2">
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarFallback className="text-xs font-medium text-white bg-blue-600">
                        {getContactInitials(senderInfo.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="bg-white border rounded-lg px-3 py-2">
                        <div className="text-sm break-words whitespace-pre-wrap leading-relaxed">
                          {messageText}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 mt-1 justify-start">
                        <span className="text-xs text-muted-foreground">
                          {timestamp}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
                
                {/* AI/Assistant messages on the right, with avatar on the right */}
                {!senderInfo.isUser && (
                  <div className="max-w-[70%] flex items-start gap-2">
                    <div className="flex-1">
                      <div className="bg-primary text-primary-foreground rounded-lg px-3 py-2">
                        <div className="text-sm break-words whitespace-pre-wrap leading-relaxed">
                          {messageText}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 mt-1 justify-start">
                        <span className="text-xs text-muted-foreground">
                          {timestamp}
                        </span>
                        {message.response_time && (
                          <span className="text-xs text-muted-foreground">
                            ({message.response_time}ms)
                          </span>
                        )}
                      </div>
                    </div>
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarFallback className="text-xs font-medium text-white bg-green-600">
                        {senderInfo.isAI ? (
                          <Bot className="h-4 w-4" />
                        ) : senderInfo.isHuman ? (
                          <User className="h-4 w-4" />
                        ) : (
                          <MessageCircle className="h-4 w-4" />
                        )}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                )}
              </div>
            );
          })}
          
          {/* Pagination info */}
          {data.data.pagination.has_more && (
            <div className="flex justify-center">
              <div className="text-muted-foreground text-xs">
                Showing {data.data.messages.length} of {data.data.pagination.total} messages
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}






