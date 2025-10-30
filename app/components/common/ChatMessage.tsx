import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { Bot, User, Check, CheckCheck, AlertCircle, Clock } from 'lucide-react';
import { Spinner } from '~/components/ui/spinner';

export interface ChatMessage {
  id: string;
  text: string;
  type: 'user' | 'ai';
  timestamp: number;
  status: 'sending' | 'sent' | 'delivered' | 'read' | 'error' | 'failed';
  sender?: string;
}

interface ChatMessageProps {
  message: ChatMessage;
  showAvatar?: boolean;
  showSender?: boolean;
  className?: string;
}

export function ChatMessageComponent({ 
  message, 
  showAvatar = true, 
  showSender = true,
  className = '' 
}: ChatMessageProps) {
  const isUser = message.type === 'user';
  
  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getStatusIcon = (status: ChatMessage['status']) => {
    switch (status) {
      case 'sending':
        return <Spinner className="size-3 text-neutral-400" />;
      case 'sent':
        return <Check className="h-3 w-3 text-neutral-400" />;
      case 'delivered':
        return <CheckCheck className="h-3 w-3 text-blue-500" />;
      case 'read':
        return <CheckCheck className="h-3 w-3 text-green-500" />;
      case 'error':
      case 'failed':
        return <AlertCircle className="h-3 w-3 text-red-500" />;
      default:
        return null;
    }
  };

  return (
    <div className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'} ${className}`}>
      {/* AI Avatar - only show for AI messages */}
      {!isUser && showAvatar && (
        <Avatar className="h-8 w-8 flex-shrink-0">
          <AvatarFallback className="bg-neutral-900 text-neutral-50">
            <Bot className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}
      
      <div className={`max-w-[75%] ${isUser ? 'order-first' : ''}`}>
        {/* Sender name for AI messages */}
        {!isUser && showSender && message.sender && (
          <span className="text-xs text-neutral-500 mb-1 block font-medium">
            {message.sender}
          </span>
        )}
        
        <div
          className={`rounded-2xl px-3 py-2 ${
            isUser
              ? message.status === 'failed' || message.status === 'error'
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
          <span>{formatTime(message.timestamp)}</span>
          {isUser && getStatusIcon(message.status)}
        </div>
      </div>
      
      {/* User Avatar - only show for user messages */}
      {isUser && showAvatar && (
        <Avatar className="h-8 w-8 flex-shrink-0">
          <AvatarFallback className="bg-neutral-200 text-neutral-700">
            <User className="h-4 w-4" />
          </AvatarFallback>
        </Avatar>
      )}
    </div>
  );
}

// Typing indicator component
interface TypingIndicatorProps {
  className?: string;
}

export function TypingIndicator({ className = '' }: TypingIndicatorProps) {
  return (
    <div className={`flex gap-3 justify-start ${className}`}>
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarFallback className="bg-neutral-900 text-neutral-50">
          <Bot className="h-4 w-4" />
        </AvatarFallback>
      </Avatar>
      
      <div className="max-w-[75%]">
        <div className="rounded-2xl px-3 py-2 bg-neutral-100 text-neutral-900">
          <div className="flex items-center gap-1">
            <div className="flex gap-1">
              <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <div className="w-2 h-2 bg-neutral-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Empty state component
interface ChatEmptyStateProps {
  title?: string;
  description?: string;
  className?: string;
}

export function ChatEmptyState({ 
  title = "Start a conversation",
  description = "Send a message to start chatting with HAL Assistant. I'm here to help you with any questions or support you need.",
  className = ''
}: ChatEmptyStateProps) {
  return (
    <div className={`text-center py-12 ${className}`}>
      <div className="w-16 h-16 bg-neutral-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Bot className="h-8 w-8 text-neutral-400" />
      </div>
      <h3 className="text-lg font-semibold text-neutral-900 mb-2">{title}</h3>
      <p className="text-sm text-neutral-500 max-w-sm mx-auto">
        {description}
      </p>
    </div>
  );
}


