import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { ScrollArea } from '~/components/ui/scroll-area';
import { CheckCircle, Loader2, AlertCircle, Bot, User } from 'lucide-react';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { useRealtimeMessageHistory } from '~/hooks/chat/useRealtimeMessageHistory';
import { useInfiniteChatSnapshots } from '~/hooks/chat/useChats';
import { useEffect, useRef } from 'react';

interface MessageListProps {
  chatId: string;
}

export function MessageList({ chatId }: MessageListProps) {
  const { data: chatSnapshots } = useInfiniteChatSnapshots({});
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  // Find the chat snapshot to get contact info
  const chatSnapshot = chatSnapshots?.pages
    ?.flatMap(page => page.data || [])
    .find(c => c.chat_id === chatId);

  // Always use the regular message history hook since chatId is actually a chat_id
  const { data: messageHistory, isLoading, error } = useRealtimeMessageHistory(chatId);
  
  // Use the regular message history for all chat types
  const currentMessageHistory = messageHistory;
  const currentIsLoading = isLoading;
  const currentError = error;

  // Auto-scroll to bottom when messages load or change
  useEffect(() => {
    const messages = currentMessageHistory?.history;
      
    if (messages && messages.length > 0) {
      // Use setTimeout to ensure DOM has updated
      setTimeout(() => {
        if (scrollAreaRef.current) {
          const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement;
          if (viewport) {
            viewport.scrollTo({
              top: viewport.scrollHeight,
              behavior: 'smooth'
            });
          }
        }
      }, 100);
    }
  }, [currentMessageHistory]);

  if (currentIsLoading) {
    return (
      <div className="flex-1 overflow-hidden">
        <ScrollArea ref={scrollAreaRef} className="h-full">
          <div className="p-4 flex items-center justify-center h-full">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </ScrollArea>
      </div>
    );
  }

  if (currentError) {
    return (
      <div className="flex-1 overflow-hidden">
        <ScrollArea ref={scrollAreaRef} className="h-full">
          <div className="p-4 flex items-center justify-center h-full">
            <div className="text-center">
              <AlertCircle className="h-6 w-6 text-destructive mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Failed to load messages</p>
            </div>
          </div>
        </ScrollArea>
      </div>
    );
  }

  const messages = currentMessageHistory?.history;
    
  if (!messages || messages.length === 0) {
    return (
      <div className="flex-1 overflow-hidden">
        <ScrollArea ref={scrollAreaRef} className="h-full">
          <div className="flex items-center justify-center h-full min-h-[400px]">
            <Empty>
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <Bot className="h-8 w-8" />
                </EmptyMedia>
                <EmptyTitle>No messages yet</EmptyTitle>
                <EmptyDescription>
                  This conversation hasn't started yet
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          </div>
        </ScrollArea>
      </div>
    );
  }

  const formatTimestamp = (timestamp: number | { sent: number; delivered?: number; read?: number }) => {
    const ts = typeof timestamp === 'number' ? timestamp : timestamp.sent;
    return new Date(ts).toLocaleTimeString();
  };

  const getSenderInfo = (from: any) => {
    if (!from) return { name: 'Unknown', isUser: false };
    
    // User messages come from web_chat, whatsapp, instagram, messenger
    // AI/Assistant messages come from ai_agent, hal_assistant, hal_dashboard
    const isUser = from.source === 'web_chat' || from.source === 'whatsapp' || from.source === 'instagram' || from.source === 'messenger';
    return {
      name: from.name || 'Unknown',
      isUser
    };
  };

  const getContactInitials = () => {
    if (!chatSnapshot?.contact_snapshot?.name) return 'U';
    return chatSnapshot.contact_snapshot.name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  return (
    <div className="flex-1 overflow-hidden">
      <ScrollArea ref={scrollAreaRef} className="h-full">
        <div className="p-4 space-y-4">
          {messages.map((item, index) => {
            // Handle regular message format
            if (item.item_type === 'log') {
              // Render engagement log
              return (
                <div key={`log-${item.log_id}`} className="flex justify-center">
                  <div className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-xs">
                    {item.message || item.event}
                  </div>
                </div>
              );
            }

            // Render regular message
            const senderInfo = getSenderInfo(item.from);
            const timestamp = formatTimestamp(item.timestamp);
            const messageText = item.content?.text || 'No content';

            return (
              <div key={item.message_id || `msg-${index}`} className={`flex ${senderInfo.isUser ? 'justify-start' : 'justify-end'}`}>
                {/* User messages on the left, with avatar on the left */}
                {senderInfo.isUser && (
                  <div className="max-w-[70%] flex items-start gap-2">
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarFallback className="text-xs font-medium text-white bg-blue-600">
                        {getContactInitials()}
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
                        <CheckCircle className="h-3 w-3 text-blue-500" />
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
                      </div>
                    </div>
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarFallback className="text-xs font-medium text-white bg-green-600">
                        <Bot className="h-4 w-4" />
                      </AvatarFallback>
                    </Avatar>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );
}

