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
import { Send, Bot, Paperclip, MessageSquare } from 'lucide-react';
import { ButtonSpinner } from '../../lib/utils/spinner';
import { usePlayground } from '~/hooks/api/usePlayground';
import { ChatMessageComponent, ChatEmptyState, TypingIndicator as ModernTypingIndicator, type ChatMessage } from '~/components/common/ChatMessage';
import type { WebChatMessageResponse } from '~/types/playground';
import { isSafari, supportsFCM, supportsSafariFCM } from '~/lib/firebase';
import { NotificationPermissionPrompt } from '~/components/NotificationPermissionPrompt';
import { NotificationDisplay, useNotificationDisplay, type FCMNotificationData } from '~/components/common/NotificationDisplay';


interface PlaygroundChatWindowProps {
  className?: string;
}

export function PlaygroundChatWindow({ className }: PlaygroundChatWindowProps) {
  const { session, loading, error, sendMessage } = usePlayground();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [isTypingFromFCM, setIsTypingFromFCM] = useState(false); // New state for FCM typing events
  const [webchatSessionId] = useState(() => `playground_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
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

  // Browser detection (removed console.log to reduce noise)
  // console.log('🍎 Browser Detection:', {
  //   safari: isSafari,
  //   supportsFCM,
  //   supportsSafariFCM,
  //   userAgent: navigator.userAgent
  // });

  // Use the reusable FCM listener hook for FCM events

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async (message: string) => {
    if (!message.trim() || !session || isSending) return;

    // Check if an agent is selected
    if (!session.selected_agent_id) {
      alert('Please select an agent first before sending messages.');
      return;
    }

    const messageId = `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const userMessage: ChatMessage = {
      id: messageId,
      text: message,
      type: 'user',
      timestamp: Date.now(),
      status: 'sending',
      sender: 'You'
    };

    setMessages(prev => [...prev, userMessage]);
    setIsSending(true);

    try {
      // Send message (don't start typing indicator - wait for FCM typing events)
      console.log('🎮 Playground: Sending message to backend');
      // Try platform-specific token first, fallback to generic token
      const fcmToken = localStorage.getItem('fcmToken_playground') || localStorage.getItem('fcmToken');
      const response = await sendMessage(message, webchatSessionId, fcmToken || undefined);
      
      // Update status of the sent message
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, status: 'sent' } : msg
      ));

      // If backend returns a direct response (e.g., for non-AI or error cases), display it
      if (response.response) {
        const aiMessage: ChatMessage = {
          id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          text: response.response,
          type: 'ai',
          timestamp: response.timestamp,
          status: 'delivered',
          sender: 'HAL Assistant'
        };

        setMessages(prev => [...prev, aiMessage]);
      } else {
        console.log('🎮 Playground: No response field in API response, waiting for FCM...');
        // Typing indicator will be controlled by FCM events only
      }
    } catch (err: any) {
      console.error('❌ Failed to send message:', err);
      // Update user message status to error
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, status: 'error' } : msg
      ));
      const errorMessage: ChatMessage = {
        id: `error_${Date.now()}`,
        text: err.message || 'Failed to send message.',
        type: 'ai',
        timestamp: Date.now(),
        status: 'error',
        sender: 'System'
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsSending(false);
    }
  };


  return (
    <div className={`h-full flex flex-col ${className}`}>
      {/* Notification Permission Prompt */}
      <div className="mb-4">
        <NotificationPermissionPrompt 
          dismissible={true}
          onPermissionChange={(permission) => {
            console.log('🔔 Notification permission changed:', permission);
            if (permission === 'granted') {
              // Re-initialize FCM if permission was granted
              console.log('🔔 Permission granted, re-initializing FCM...');
            }
          }}
          onDismiss={() => {
            console.log('🔔 Notification prompt dismissed by user');
          }}
        />
      </div>


      {/* Chat Messages */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <div 
          ref={scrollAreaRef}
          className="flex-1 px-4 overflow-y-auto"
          style={{ scrollBehavior: 'smooth' }}
        >
          <div className="py-4 space-y-4">
            {messages.length === 0 ? (
              <div className="flex items-center justify-center h-full min-h-[400px]">
                <Empty>
                  <EmptyHeader>
                    <EmptyMedia variant="icon">
                      <MessageSquare className="h-8 w-8" />
                    </EmptyMedia>
                    <EmptyTitle>Start a conversation</EmptyTitle>
                    <EmptyDescription>
                      {session?.selected_agent_id 
                        ? "Send a message to test your playground configuration"
                        : "Select an agent in the left panel to start chatting"
                      }
                    </EmptyDescription>
                  </EmptyHeader>
                </Empty>
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessageComponent 
                  key={message.id} 
                  message={message}
                  showAvatar={true}
                  showSender={true}
                />
              ))
            )}
            
            {/* Typing indicator */}
            {isTypingFromFCM && <ModernTypingIndicator />}
          </div>
        </div>
      </div>

       {/* Input Area */}
       <div className="px-2 pt-1 pb-2 flex-shrink-0">
         {error && (
           <Alert variant="destructive" className="mb-2">
             <AlertDescription>{error}</AlertDescription>
           </Alert>
         )}
         
         <ChatInput
           onSendMessage={handleSendMessage}
           disabled={isSending || loading || !session?.selected_agent_id}
           isLoading={isSending}
           placeholder="Ask, Search or Chat..."
         />
      </div>
    </div>
  );
}