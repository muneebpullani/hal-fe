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
  const { messages, sendMessage, retryMessage, isLoading, error, isTyping } = useMessages();
  const { user } = useUser();
  
  const [isSending, setIsSending] = useState(false);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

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

  // Auto-scroll to bottom when new messages arrive or typing indicator changes
  useEffect(() => {
    // Use requestAnimationFrame for better timing with DOM updates
    const rafId = requestAnimationFrame(() => {
      // Double RAF to ensure DOM is fully updated
      requestAnimationFrame(() => {
        scrollToBottom();
      });
    });
    
    return () => cancelAnimationFrame(rafId);
  }, [messages, isTyping, isSending, scrollToBottom]);

  // Focus the textarea after message is sent
  useEffect(() => {
    if (!isSending && !isLoading && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [isSending, isLoading]);

  const handleSendMessage = async (message: string) => {
    if (!message.trim() || isSending) return;

    const messageText = message.trim();
    setIsSending(true);

    // Immediately scroll to bottom when user sends a message
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        scrollToBottom();
      });
    });

    try {
      console.log('💬 Sending message:', messageText);
      await sendMessage(messageText);
      console.log('✅ Message sent successfully');
    } catch (err: any) {
      console.error('❌ Error sending message:', err);
      // Error handling is done by the MessageProvider
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleFileUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.accept = 'image/*,.pdf,.doc,.docx,.txt';
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files && files.length > 0) {
        console.log('Files selected:', files);
        alert(`Selected ${files.length} file(s). File upload functionality will be implemented.`);
      }
    };
    input.click();
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  const getStatusIcon = (status: ChatMessage['status']) => {
    switch (status) {
      case 'sending':
        return <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />;
      case 'sent':
        return <Check className="h-3 w-3 text-muted-foreground" />;
      case 'delivered':
        return <CheckCheck className="h-3 w-3 text-blue-500" />;
      case 'read':
        return <CheckCheck className="h-3 w-3 text-green-500" />;
      case 'error':
        return <AlertCircle className="h-3 w-3 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <Card className={`h-full flex flex-col bg-white ${className}`}>

      
      {/* Messages Area */}
      <CardContent className="flex-1 flex flex-col p-0 overflow-hidden">
        <ScrollArea className="flex-1 px-4" ref={scrollAreaRef}>
          <div className="py-4 space-y-3">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <MessageSquare className="h-8 w-8 text-neutral-400" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-900 mb-2">Start a conversation</h3>
                <p className="text-sm text-neutral-500 max-w-sm mx-auto">
                  Send a message to start chatting with Web Chat Support. I'm here to help you with any questions or support you need.
                </p>
              </div>
                ) : (
                  messages.map((message, index) => {
                    const isUser = message.type === 'user' || message.sender === 'user';
                    return (
                  <div key={message.id} className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
                    {/* AI Avatar - only show for AI messages */}
                    {!isUser && (
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarFallback className="bg-neutral-900 text-neutral-50">
                          <Bot className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                    
                    <div className={`max-w-[75%] ${isUser ? 'order-first' : ''}`}>
                      {/* Sender name for AI messages */}
                      {!isUser && (
                        <span className="text-xs text-neutral-500 mb-1 block font-medium">
                          Web Chat Support
                        </span>
                      )}
                      
                      <div
                        className={`rounded-2xl px-3 py-2 ${
                          isUser
                            ? message.status === 'failed' 
                              ? 'bg-red-100 border border-red-300 text-red-900'
                              : 'bg-neutral-900 text-neutral-50'
                            : 'bg-neutral-100 text-neutral-900'
                        }`}
                      >
                        <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.text}</p>
                      </div>
                      
                      <div className={`flex items-center gap-1 mt-1 text-xs text-neutral-400 ${
                        isUser ? 'justify-end' : 'justify-start'
                      }`}>
                        <Clock className="h-3 w-3" />
                        <span>{formatTime(message.timestamps.sentAt.getTime())}</span>
                        {isUser && getStatusIcon(message.status)}
                        {message.status === 'failed' && (
                          <>
                            <span className="text-red-500 ml-1 font-medium">Failed</span>
                            <button
                              onClick={() => retryMessage(message.id)}
                              className="ml-2 inline-flex items-center gap-1 px-2 py-1 text-xs bg-red-100 hover:bg-red-200 text-red-700 rounded-md transition-colors"
                              disabled={isSending || isLoading}
                            >
                              <RotateCcw className="h-3 w-3" />
                              Retry
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                    
                    {/* User Avatar - only show for user messages */}
                    {isUser && (
                      <Avatar className="h-8 w-8 flex-shrink-0">
                        <AvatarFallback className="bg-neutral-200 text-neutral-700">
                          <User className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                );
              })
            )}
            
                {/* Typing indicator */}
                <TypingIndicator 
                  isVisible={isTyping}
                  senderName="Web Chat Support"
                  messageText="is typing..."
                />
          </div>
        </ScrollArea>

        <Separator />

        {/* Input Area */}
        <div className="p-4 flex-shrink-0">
          {error && (
            <Alert variant="destructive" className="mb-4 border-red-300 bg-red-50">
              <AlertCircle className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800 font-medium">{error}</AlertDescription>
            </Alert>
          )}
          
          <ChatInput
            onSendMessage={handleSendMessage}
            onFileUpload={handleFileUpload}
            disabled={isSending || isLoading}
            isLoading={isSending}
            placeholder="Type a message..."
          />
          
          <div className="flex items-center justify-between mt-2 text-xs text-neutral-400">
            <span>Press Enter to send, Shift+Enter for new line</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
