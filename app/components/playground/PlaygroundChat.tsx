import { useState, useRef, useCallback, useEffect } from 'react';
// Force refresh to fix useEffect import issue
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Button } from '~/components/ui/button';
import { ChatInput } from '~/components/common/ChatInput';
import { ScrollArea } from '~/components/ui/scroll-area';
import { Alert, AlertDescription } from '~/components/ui/alert';
import { Send, Bot } from 'lucide-react';
import { Spinner } from '~/components/ui/spinner';
import { usePlayground } from '~/hooks/api/usePlayground';
import { useFCMLifecycle, type FCMTokenState } from '~/hooks/fcm/useFCMLifecycle';
import { FCMStatusBadge } from '~/components/ui/fcm-status-badge';
import { ChatMessageComponent, ChatEmptyState, TypingIndicator as ModernTypingIndicator, type ChatMessage } from '~/components/common/ChatMessage';
import type { WebChatMessageResponse } from '~/types/playground';


interface PlaygroundChatProps {
  className?: string;
}

export function PlaygroundChat({ className }: PlaygroundChatProps) {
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
    console.log('🎮 Session state:', session);
    console.log('🎮 Selected agent ID:', session.selected_agent_id);
    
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
      
      // Update user message status to sent
      setMessages(prev => prev.map(msg => 
        msg.id === messageId ? { ...msg, status: 'sent' } : msg
      ));

      // Debug: Log the API response
      console.log('🎮 Playground: API Response received:', response);
      
      // Note: AI response will be handled by FCM listener
      // If FCM doesn't work, we can fallback to the direct response
      if (response.response) {
        console.log('🎮 Playground: Fallback - adding AI response directly');
        
        // Add a small delay to show typing indicator
        setTimeout(() => {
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
        }, 1000);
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



  if (!session) {
    return (
      <Card className={className}>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto">
              <Spinner className="size-8 text-muted-foreground" />
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Initializing Session</h3>
              <p className="text-muted-foreground">
                Creating playground session...
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`h-full flex flex-col ${className}`}>
      {/* Messages Area - Takes Available Height */}
      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
          <div className="py-4 space-y-4">
            {messages.length === 0 ? (
              <ChatEmptyState 
                title="Start a conversation"
                description={session?.selected_agent_id 
                  ? "Send a message to test your playground configuration"
                  : "Please select an agent first to start chatting"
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
            placeholder="Chat with your prompt..."
          />
        </div>
      </CardContent>
    </Card>
  );
}
