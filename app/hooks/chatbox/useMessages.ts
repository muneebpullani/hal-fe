// Hooks for chatbox functionality
import { useMessages as useMessageContext } from '~/contexts/chatbox/MessageProvider';
import { useState, useRef, useCallback } from 'react';

export function useMessages() {
  const context = useMessageContext();
  return {
    messages: context.messages,
    isLoading: context.isLoading,
    error: context.error,
    sendMessage: context.sendMessage,
    retryMessage: context.retryMessage,
    markAsRead: context.markAsRead,
    loadMoreMessages: context.loadMoreMessages,
    hasMoreMessages: context.hasMoreMessages,
    isTyping: context.isTyping,
    setIsTyping: context.setIsTyping,
    fetchMessageHistory: context.fetchMessageHistory,
    addSystemMessage: context.addSystemMessage,
  };
}

export function useSmartScrollToBottom() {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const [isNearBottom, setIsNearBottom] = useState(true);
  
  const handleMessagesChange = useCallback((count: number) => {
    // Check if user is near bottom
    if (scrollAreaRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = scrollAreaRef.current;
      const threshold = 100; // pixels from bottom
      const nearBottom = scrollTop + clientHeight >= scrollHeight - threshold;
      setIsNearBottom(nearBottom);
    }
  }, []);
  
  const scrollToBottomNow = useCallback(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTop = scrollAreaRef.current.scrollHeight;
      setIsNearBottom(true);
    }
  }, []);
  
  const scrollToBottom = useCallback((behavior: 'smooth' | 'auto') => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({
        top: scrollAreaRef.current.scrollHeight,
        behavior,
      });
      setIsNearBottom(true);
    }
  }, []);
  
  return {
    scrollAreaRef,
    handleMessagesChange,
    scrollToBottomNow,
    scrollToBottom,
    isNearBottom,
  };
}
