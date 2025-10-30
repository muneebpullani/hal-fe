import { Avatar, AvatarFallback } from './avatar';
import { Bot } from 'lucide-react';

interface TypingIndicatorProps {
  /** Whether the typing indicator should be visible */
  isVisible: boolean;
  /** The name of the person/entity typing */
  senderName?: string;
  /** Custom avatar fallback text */
  avatarFallback?: string;
  /** Custom avatar background color class */
  avatarClassName?: string;
  /** Custom message text */
  messageText?: string;
  /** Additional CSS classes */
  className?: string;
}

export function TypingIndicator({
  isVisible,
  senderName = 'HAL Assistant',
  avatarFallback = 'HA',
  avatarClassName = 'bg-neutral-900 text-neutral-50',
  messageText = 'is typing...',
  className = ''
}: TypingIndicatorProps) {
  if (!isVisible) return null;

  return (
    <div className={`flex gap-3 justify-start ${className}`}>
      <Avatar className="h-8 w-8 flex-shrink-0">
        <AvatarFallback className={avatarClassName}>
          <Bot className="h-4 w-4" />
        </AvatarFallback>
      </Avatar>
      <div className="flex flex-col max-w-[75%] items-start">
        <div className="bg-neutral-100 text-neutral-900 rounded-2xl px-4 py-3 inline-flex items-center gap-1">
          <div 
            className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" 
            style={{ animationDelay: '0ms' }}
          />
          <div 
            className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" 
            style={{ animationDelay: '150ms' }}
          />
          <div 
            className="w-1.5 h-1.5 bg-neutral-400 rounded-full animate-bounce" 
            style={{ animationDelay: '300ms' }}
          />
        </div>
      </div>
    </div>
  );
}
