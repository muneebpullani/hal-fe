/**
 * Webchat Interface with Message History Loading
 * 
 * This component handles proper loading patterns:
 * 1. Shows loading state while fetching message history
 * 2. Only renders chat interface once history is loaded
 * 3. Uses chat_id based retrieval for conversation continuity
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { Card, CardContent } from '~/components/ui/card';
import { ScrollArea } from '~/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Separator } from '~/components/ui/separator';
import { Send, Loader2, User, Clock, MessageSquare, Check, CheckCheck, AlertCircle, Bot, Paperclip, RotateCcw } from 'lucide-react';
import { TypingIndicator } from '~/components/ui/typing-indicator';
import { useMessages } from '~/hooks/chatbox/useMessages';
import { useUser } from '~/contexts/chatbox/UserProvider';
import { ChatInput } from '~/components/common/ChatInput';
import { NotificationPermissionPrompt } from '~/components/NotificationPermissionPrompt';
import { useWebchatMessageHistory } from '~/hooks/useWebchatMessageHistory';
import { NotificationDisplay, useNotificationDisplay } from '~/components/common/NotificationDisplay';

interface ChatMessage {
  id: string;
  text: string;
  type: 'user' | 'ai';
  timestamp: number;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'error';
  sender?: string;
}

interface WebChatInterfaceProps {
  className?: string;
}

export function WebChatInterface({ className }: WebChatInterfaceProps) {
  const { user } = useUser();
  
  // Get user ID for chat_id generation
  const userId = user?.firebase_uid || user?.id || null;
  
  // Fetch message history using chat_id (gets ALL messages for user on webchat platform)
  const {
    isLoading: isHistoryLoading,
    error: historyError,
    messages: historyMessages,
    isReady: isHistoryReady,
    isEmpty: isHistoryEmpty,
    chatId,
  } = useWebchatMessageHistory({
    userId,
    platform: 'web_chat',
    params: {
      limit: 50,
      include_logs: false,
    },
    enabled: !!userId, // Only fetch if we have a user ID
  });

  // Current session messages (for new messages in this session)
  const { messages: sessionMessages, sendMessage, retryMessage, isLoading, error, isTyping } = useMessages();
  
  // Combine history messages with current session messages
  const allMessages = [...historyMessages, ...sessionMessages];
  
  const [isSending, setIsSending] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Notification display state
  const { notifications, addNotification, removeNotification } = useNotificationDisplay();
  
  // Separate chat events from other notifications
  const chatEvents = notifications.filter(n => 
    n.type === 'typing.started' || n.type === 'typing.stopped' || n.type === 'ai.message.text'
  );
  const otherNotifications = notifications.filter(n => 
    !['typing.started', 'typing.stopped', 'ai.message.text'].includes(n.type)
  );

  // Robust scroll to bottom function
  const scrollToBottom = useCallback(() => {
    if (scrollAreaRef.current) {
      // For Radix ScrollArea, we need to find the viewport element
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement;
      if (viewport) {
        viewport.scrollTop = viewport.scrollHeight;
        console.log('📜 Scrolled to bottom (viewport), scrollTop:', viewport.scrollTop, 'scrollHeight:', viewport.scrollHeight);
      } else {
        // Fallback to the root element
        const element = scrollAreaRef.current;
        element.scrollTop = element.scrollHeight;
        console.log('📜 Scrolled to bottom (fallback), scrollTop:', element.scrollTop, 'scrollHeight:', element.scrollHeight);
      }
    }
  }, []);

  // Scroll to bottom when messages change
  useEffect(() => {
    scrollToBottom();
  }, [allMessages, scrollToBottom]);

  // Scroll to bottom when typing indicator changes
  useEffect(() => {
    if (isTyping) {
      scrollToBottom();
    }
  }, [isTyping, scrollToBottom]);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!message.trim() || isSending) return;

    setIsSending(true);
    try {
      await sendMessage(message);
      // Scroll to bottom after sending
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  }, [sendMessage, isSending, scrollToBottom]);

  const handleRetryMessage = useCallback(async (messageId: string) => {
    try {
      await retryMessage(messageId);
      setTimeout(scrollToBottom, 100);
    } catch (error) {
      console.error('Failed to retry message:', error);
    }
  }, [retryMessage, scrollToBottom]);

  const formatTimestamp = useCallback((timestamp: number) => {
    return new Date(timestamp * 1000).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }, []);

  const getStatusIcon = useCallback((status: string) => {
    switch (status) {
      case 'sending':
        return <Loader2 className="h-3 w-3 animate-spin text-gray-400" />;
      case 'sent':
        return <Check className="h-3 w-3 text-gray-400" />;
      case 'delivered':
        return <CheckCheck className="h-3 w-3 text-gray-400" />;
      case 'read':
        return <CheckCheck className="h-3 w-3 text-blue-500" />;
      case 'error':
        return <AlertCircle className="h-3 w-3 text-red-500" />;
      default:
        return null;
    }
  }, []);

  // Show loading state while fetching message history
  if (isHistoryLoading) {
    return (
      <Card className={`h-[600px] ${className}`}>
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-500" />
            <p className="text-gray-600">Loading your chat history...</p>
            <p className="text-sm text-gray-500 mt-2">
              {chatId ? `Chat ID: ${chatId}` : 'Preparing chat...'}
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Show error state if history loading failed
  if (historyError) {
    return (
      <Card className={`h-[600px] ${className}`}>
        <CardContent className="flex items-center justify-center h-full">
          <Alert className="max-w-md">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <p className="font-medium">Failed to load chat history</p>
              <p className="text-sm text-gray-600 mt-1">
                {historyError instanceof Error ? historyError.message : 'Unknown error occurred'}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Chat ID: {chatId || 'Unknown'}
              </p>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  // Only render chat interface once history is ready
  if (!isHistoryReady) {
    return (
      <Card className={`h-[600px] ${className}`}>
        <CardContent className="flex items-center justify-center h-full">
          <div className="text-center">
            <MessageSquare className="h-8 w-8 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600">Preparing chat interface...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={`h-[600px] ${className}`}>

      {/* Notification Display */}
      {otherNotifications.length > 0 && (
        <div className="mb-4">
          <NotificationDisplay
            notifications={otherNotifications}
            onRemove={removeNotification}
            renderAsChat={false}
          />
        </div>
      )}

      {/* Chat Interface */}
      <Card className="h-full flex flex-col">
        {/* Chat Header */}
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Avatar className="h-8 w-8">
                <AvatarFallback>
                  <Bot className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div>
                <h3 className="font-medium">Web Chat Support</h3>
                <p className="text-sm text-gray-500">
                  {isHistoryEmpty ? 'Start a new conversation' : `${allMessages.length} messages`}
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-500">
              {chatId && `Chat: ${chatId}`}
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <CardContent className="flex-1 p-0 overflow-hidden">
          <ScrollArea ref={scrollAreaRef} className="h-full">
            <div className="p-4 space-y-4">
              {/* History Messages */}
              {historyMessages.map((message) => (
                <div
                  key={`history-${message.id}`}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-3 py-2 ${
                      message.type === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs opacity-70">
                        {formatTimestamp(message.timestamp)}
                      </span>
                      {message.type === 'user' && (
                        <div className="ml-2">
                          {getStatusIcon(message.status)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Current Session Messages */}
              {sessionMessages.map((message) => (
                <div
                  key={`session-${message.id}`}
                  className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg px-3 py-2 ${
                      message.type === 'user'
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 text-gray-900'
                    }`}
                  >
                    <p className="text-sm">{message.text}</p>
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs opacity-70">
                        {formatTimestamp(message.timestamp)}
                      </span>
                      {message.type === 'user' && (
                        <div className="ml-2">
                          {getStatusIcon(message.status)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {/* Typing Indicator */}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 rounded-lg px-3 py-2">
                    <TypingIndicator />
                  </div>
                </div>
              )}

              {/* Error Message */}
              {error && (
                <Alert className="max-w-md mx-auto">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>
                    <p className="font-medium">Failed to send message</p>
                    <p className="text-sm text-gray-600 mt-1">{error}</p>
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </ScrollArea>
        </CardContent>

        {/* Chat Input */}
        <div className="p-4 border-t">
          <ChatInput
            onSendMessage={handleSendMessage}
            disabled={isSending || isLoading}
            placeholder="Type your message..."
            ref={textareaRef}
          />
        </div>
      </Card>
    </div>
  );
}

