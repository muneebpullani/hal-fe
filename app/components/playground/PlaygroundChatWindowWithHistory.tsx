/**
 * Playground Chat Window with Message History Loading
 * 
 * This component handles proper loading patterns:
 * 1. Shows loading state while fetching message history
 * 2. Only renders chat interface once history is loaded
 * 3. Uses session_id based retrieval for playground sessions
 */

import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '~/components/ui/button';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { ChatInput } from '~/components/common/ChatInput';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { Send, Bot, Paperclip, MessageSquare, Loader2, AlertCircle } from 'lucide-react';
import { ButtonSpinner } from '../../lib/utils/spinner';
import { usePlayground } from '~/hooks/api/usePlayground';
import { useFCMLifecycle } from '~/hooks/fcm/useFCMLifecycle';
import { ChatMessageComponent, ChatEmptyState, TypingIndicator as ModernTypingIndicator, type ChatMessage } from '~/components/common/ChatMessage';
import type { WebChatMessageResponse } from '~/types/playground';
import { isSafari, supportsFCM, supportsSafariFCM } from '~/lib/firebase';
import { NotificationPermissionPrompt } from '~/components/NotificationPermissionPrompt';
import { NotificationDisplay, useNotificationDisplay, type FCMNotificationData } from '~/components/common/NotificationDisplay';
import { usePlaygroundMessageHistory } from '~/hooks/usePlaygroundMessageHistory';

interface PlaygroundChatWindowProps {
  className?: string;
}

export function PlaygroundChatWindow({ className }: PlaygroundChatWindowProps) {
  const { session, loading, error, sendMessage } = usePlayground();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [isTypingFromFCM, setIsTypingFromFCM] = useState(false);
  // Use backend-issued playground session id
  const playgroundSessionId = session?.session_id || null;
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  
  // Notification display state
  const { notifications, addNotification, removeNotification } = useNotificationDisplay();
  
  // Separate chat events from other notifications
  const chatEvents = notifications.filter(n => 
    n.type === 'typing.started' || n.type === 'typing.stopped' || n.type === 'ai.message.text'
  );
  const otherNotifications = notifications.filter(n => 
    !['typing.started', 'typing.stopped', 'ai.message.text'].includes(n.type)
  );

  // Fetch message history using session_id (gets messages for this specific playground session)
  const {
    isLoading: isHistoryLoading,
    error: historyError,
    messages: historyMessages,
    isReady: isHistoryReady,
    isEmpty: isHistoryEmpty,
    sessionId: historySessionId,
  } = usePlaygroundMessageHistory({
    sessionId: session?.session_id || null,
    params: {
      limit: 50,
    },
    enabled: !!session?.session_id, // Only fetch if we have a session
  });

  // Combine history messages with current session messages
  const allMessages = [...historyMessages, ...messages];

  // Browser detection
  console.log('🍎 Browser Detection:', {
    safari: isSafari,
    supportsFCM,
    supportsSafariFCM,
  });

  // Register FCM token for playground once session is ready
  const { tokenState: playgroundFcmState } = useFCMLifecycle({
    platform: 'playground',
    sessionId: playgroundSessionId || undefined,
    autoRegister: !!playgroundSessionId,
    enableDebugLogging: true,
  });

  // Debug logging for FCM state
  useEffect(() => {
    console.log('🎮 Playground FCM State:', {
      sessionId: playgroundSessionId,
      tokenState: playgroundFcmState,
      hasSession: !!playgroundSessionId
    });
  }, [playgroundSessionId, playgroundFcmState]);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!message.trim() || isSending || !session) return;

    setIsSending(true);
    try {
      // Add user message to local state immediately
      const userMessage: ChatMessage = {
        id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        text: message,
        type: 'user',
        timestamp: Date.now() / 1000,
        sender: 'You',
      };
      
      setMessages(prev => [...prev, userMessage]);

      // Send message to backend
      const response = await sendMessage(message);
      console.log('🎮 Playground: Message sent, response:', response);
      
    } catch (error) {
      console.error('🎮 Playground: Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  }, [sendMessage, isSending, session]);

  // Show loading state while fetching message history
  if (isHistoryLoading) {
    return (
      <div className={`h-[600px] ${className}`}>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-500" />
            <p className="text-gray-600">Loading playground session history...</p>
            <p className="text-sm text-gray-500 mt-2">
              {historySessionId ? `Session: ${historySessionId}` : 'Preparing session...'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state if history loading failed
  if (historyError) {
    return (
      <div className={`h-[600px] ${className}`}>
        <div className="flex items-center justify-center h-full">
          <Alert className="max-w-md">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <p className="font-medium">Failed to load playground history</p>
              <p className="text-sm text-gray-600 mt-1">
                {historyError instanceof Error ? historyError.message : 'Unknown error occurred'}
              </p>
              <p className="text-xs text-gray-500 mt-2">
                Session: {historySessionId || 'Unknown'}
              </p>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // Show playground loading state
  if (loading) {
    return (
      <div className={`h-[600px] ${className}`}>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-purple-500" />
            <p className="text-gray-600">Loading playground...</p>
          </div>
        </div>
      </div>
    );
  }

  // Show error state
  if (error) {
    return (
      <div className={`h-[600px] ${className}`}>
        <div className="flex items-center justify-center h-full">
          <Alert className="max-w-md">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <p className="font-medium">Failed to load playground</p>
              <p className="text-sm text-gray-600 mt-1">{error}</p>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  // Only render chat interface once history is ready and session is loaded
  if (!isHistoryReady || !session) {
    return (
      <div className={`h-[600px] ${className}`}>
        <div className="flex items-center justify-center h-full">
          <div className="text-center">
            <MessageSquare className="h-8 w-8 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600">Preparing playground interface...</p>
            {playgroundSessionId ? (
              <p className="text-xs text-gray-500 mt-2">Session: {playgroundSessionId}</p>
            ) : null}
            <p className="text-xs text-gray-500 mt-1">
              FCM Status: {playgroundFcmState === 'loading' ? 'Registering...' : 
                          playgroundFcmState === 'active' ? 'Ready' : 
                          playgroundFcmState === 'error' ? 'Failed' : 
                          playgroundFcmState === 'inactive' ? 'Disabled' : playgroundFcmState}
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-[600px] ${className}`}>
      {/* Notification Permission Prompt */}
      {!supportsFCM && !supportsSafariFCM && (
        <div className="mb-4">
          <NotificationPermissionPrompt
            onRequest={() => {}}
            onDismiss={() => {}}
          />
        </div>
      )}


      {/* Chat Interface */}
      <div className="h-full flex flex-col border rounded-lg bg-white">
        {/* Chat Header */}
        <div className="p-4 border-b">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Bot className="h-6 w-6 text-purple-500" />
              <div>
                <h3 className="font-medium">Playground Chat</h3>
                <p className="text-sm text-gray-500">
                  {isHistoryEmpty && allMessages.length === 0 ? 'Start a new conversation' : `${allMessages.length} messages`}
                </p>
              </div>
            </div>
            <div className="text-xs text-gray-500">
              {historySessionId && `Session: ${historySessionId.slice(-8)}`}
            </div>
          </div>
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* History Messages */}
          {historyMessages.map((message) => (
            <ChatMessageComponent
              key={`history-${message.id}`}
              message={message}
            />
          ))}

          {/* Current Session Messages */}
          {allMessages.map((message) => (
            <ChatMessageComponent
              key={`session-${message.id}`}
              message={message}
            />
          ))}

          {/* Typing Indicator */}
          {(isTypingFromFCM) && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-lg px-3 py-2">
                <ModernTypingIndicator isVisible={true} />
              </div>
            </div>
          )}

          {/* Empty State */}
          {isHistoryEmpty && allMessages.length === 0 && (
            <ChatEmptyState />
          )}
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t">
          <div className="flex items-center space-x-2">
            <ChatInput
              onSendMessage={handleSendMessage}
              disabled={isSending}
              placeholder="Type your message..."
            />
            <Button
              onClick={() => handleSendMessage('')}
              disabled={isSending}
              size="sm"
              className="px-3"
            >
              {isSending ? (
                <ButtonSpinner size="sm" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

