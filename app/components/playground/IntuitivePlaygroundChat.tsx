import { useState, useRef, useCallback, useEffect } from 'react';
import { Card, CardContent } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { ChatInput } from '~/components/common/ChatInput';
import { ScrollArea } from '~/components/ui/scroll-area';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Send, Bot } from 'lucide-react';
import { ButtonSpinner } from '../../lib/utils/spinner';
import { usePlayground } from '~/hooks/api/usePlayground';
import { useFCMLifecycle, type FCMTokenState } from '~/hooks/fcm/useFCMLifecycle';
import { FCMStatusBadge } from '~/components/ui/fcm-status-badge';
import { SimpleAgentSelector } from './SimpleAgentSelector';
import { ChatMessageComponent, ChatEmptyState, TypingIndicator as ModernTypingIndicator, type ChatMessage } from '~/components/common/ChatMessage';
import type { WebChatMessageResponse } from '~/types/playground';


interface IntuitivePlaygroundChatProps {
  className?: string;
  onAgentUpdate?: (agentId: string, version: string) => void;
  onConfigUpdate?: (prompts: SystemPrompts) => void;
}

export function IntuitivePlaygroundChat({ className, onAgentUpdate, onConfigUpdate }: IntuitivePlaygroundChatProps) {
  const { session, loading, error, sendMessage } = usePlayground();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isSending, setIsSending] = useState(false);
  const [webchatSessionId] = useState(() => `playground_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  // Use unified FCM lifecycle hook for playground
  const {
    fcmToken,
    tokenState: fcmTokenState,
    refreshToken: refreshFCMToken
  } = useFCMLifecycle({
    platform: 'playground',
    sessionId: webchatSessionId,

  // Use the reusable FCM listener hook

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
      const response: WebChatMessageResponse = await sendMessage(message, webchatSessionId, fcmToken || undefined);
      
      // Update user message status
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, status: 'sent' } : msg
      ));

      // If response has immediate content, add it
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
        // Typing indicator is now managed by FCM events
      } else {
        console.log('🎮 Playground: No response field in API response, waiting for FCM...');
        // Typing indicator will be controlled by FCM events only
      }
    } catch (err: any) {
      // Update user message status to error
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, status: 'error' } : msg
      ));

      // Add error message
      const errorMessage: ChatMessage = {
        id: `error_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        text: `Error: ${err.message || 'Failed to send message'}`,
        type: 'ai',
        timestamp: Date.now(),
        status: 'error',
        sender: 'System'
      };

      setMessages(prev => [...prev, errorMessage]);
      // Typing indicator is now managed by FCM events
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };


  return (
    <div className={`h-full flex flex-col ${className}`}>
      {/* Agent Selector */}
      <SimpleAgentSelector 
        onAgentUpdate={onAgentUpdate}
      />

      {/* Chat Interface */}
      <Card className="flex-1 flex flex-col">
        <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
          <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
            <div className="py-4 space-y-4">
            {messages.length === 0 ? (
              <ChatEmptyState 
                title="Start a conversation"
                description={session?.selected_agent_id 
                  ? "Send a message to test your playground configuration"
                  : "Select an agent above to start chatting"
                }
              />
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
              {isTyping && <ModernTypingIndicator />}
            </div>
          </ScrollArea>

          {/* Input Area - Fixed at Bottom */}
          <div className="border-t p-4 flex-shrink-0">
            {error && (
              <Alert variant="destructive" className="mb-3">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            
            {/* FCM Token Status */}
            <div className="mb-3">
              <FCMStatusBadge 
                status={fcmTokenState}
                onRefresh={refreshFCMToken}
              />
            </div>
            
            <ChatInput
              onSendMessage={handleSendMessage}
              disabled={isSending || loading || !session?.selected_agent_id}
              isLoading={isSending}
              placeholder={session?.selected_agent_id ? "Type your message..." : "Select an agent first..."}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
