import { createContext, useContext, useEffect, useState, useCallback, useMemo, type ReactNode } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { useUser } from './UserProvider';
import { useChatbox } from './ChatboxProvider';
import { fetchUserMessages } from '~/lib/chatbox/api-service';
import type { Message } from '~/types/chatbox/message';

interface MessageContextType {
  messages: Message[];
  isLoading: boolean;
  isLoadingHistory: boolean;
  error: string | null;
  sendMessage: (text: string) => Promise<void>;
  retryMessage: (messageId: string) => Promise<void>;
  markAsRead: (messageId: string) => Promise<void>;
  loadMoreMessages: () => Promise<void>;
  hasMoreMessages: boolean;
  isTyping: boolean;
  setIsTyping: (typing: boolean) => void;
  fetchMessageHistory: () => Promise<void>;
  addSystemMessage: (text: string) => void;
}

const MessageContext = createContext<MessageContextType | undefined>(undefined);

interface MessageProviderProps {
  children: ReactNode;
  tenantSlug: string;
}

// Message deduplication utility
const deduplicateMessages = (existing: Message[], incoming: Message[]): Message[] => {
  const existingIds = new Set(existing.map(m => m.id));
  const newMessages = incoming.filter(m => !existingIds.has(m.id));
  return [...existing, ...newMessages].sort((a, b) => 
    a.timestamps.sentAt.getTime() - b.timestamps.sentAt.getTime()
  );
};

export function MessageProvider({ children, tenantSlug }: MessageProviderProps) {
  const queryClient = useQueryClient();
  const { user } = useUser();
  const { sendChatMessage } = useChatbox();
  
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasMoreMessages, setHasMoreMessages] = useState(true);
  const [isTyping, setIsTyping] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [hasFetchedHistory, setHasFetchedHistory] = useState(false);

  // Fetch message history on start
  const fetchMessageHistory = useCallback(async () => {
    if (!user?.web_user_id || hasFetchedHistory) {
      console.log('MessageContext - Cannot fetch history: missing user or already fetched');
      return;
    }

    try {
      setIsLoadingHistory(true);
      setError(null);
      console.log('MessageContext - Fetching message history for user:', user.web_user_id);

      // Get tenant slug from ChatboxProvider
      if (!tenantSlug) {
        throw new Error('Tenant slug not available');
      }

      // Note: Backend doesn't have web_chat message fetch endpoint yet
      // For now, we'll start with empty messages and let users send new ones
      console.log('Starting with empty message history - backend fetch endpoint not implemented yet');
      const response = { data: { messages: [] } };

      if (response.data?.messages) {
        // Convert API messages to Message format
        const apiMessages: Message[] = response.data.messages.map((msg: any) => ({
          id: msg.id,
          text: msg.content || msg.text,
          sender: msg.sender_name || msg.sender,
          type: msg.message_type || msg.type,
          status: msg.status || 'read',
          timestamps: {
            sentAt: new Date(msg.created_at || msg.timestamp),
            receivedAt: msg.received_at ? new Date(msg.received_at) : undefined,
            deliveredAt: msg.delivered_at ? new Date(msg.delivered_at) : undefined,
            readAt: msg.read_at ? new Date(msg.read_at) : undefined,
          },
          media: msg.media_attachments?.map((media: any) => ({
            id: media.id,
            filename: media.filename,
            type: media.type,
            size: media.size,
            preview_url: media.preview_url,
            download_url: media.download_url,
            caption: media.caption,
          })),
        }));

        console.log('MessageContext - Fetched', apiMessages.length, 'messages from API');
        setMessages(apiMessages);
        setHasMoreMessages(false); // TODO: Implement pagination when API supports it
      } else {
        // Fallback to welcome message if no messages
        const welcomeMessage: Message = {
          id: 'welcome-1',
          text: 'Welcome to the chat! How can I help you today?',
          sender: 'AI Assistant',
          type: 'ai',
          status: 'read',
          timestamps: {
            sentAt: new Date(Date.now() - 60000),
          },
        };
        setMessages([welcomeMessage]);
        setHasMoreMessages(false);
      }
      
      setHasFetchedHistory(true);
    } catch (err) {
      console.error('MessageContext - Error fetching message history:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch message history';
      setError(errorMessage);
      
      // Fallback to welcome message on error
      const welcomeMessage: Message = {
        id: 'welcome-1',
        text: 'Welcome to the chat! How can I help you today?',
        sender: 'AI Assistant',
        type: 'ai',
        status: 'read',
        timestamps: {
          sentAt: new Date(Date.now() - 60000),
        },
      };
      setMessages([welcomeMessage]);
      setHasFetchedHistory(true);
    } finally {
      setIsLoadingHistory(false);
    }
  }, [user?.web_user_id, tenantSlug, hasFetchedHistory]);

  // Fetch history when user is available (only once)
  useEffect(() => {
    if (user?.web_user_id && !isLoadingHistory && !hasFetchedHistory) {
      fetchMessageHistory();
    }
  }, [user?.web_user_id, tenantSlug, isLoadingHistory, hasFetchedHistory, fetchMessageHistory]);


  // Send message function
  const sendMessage = useCallback(async (text: string) => {
    if (!user?.web_user_id) {
      throw new Error('User not available');
    }

    console.log('MessageContext - Sending message:', text);

    setIsLoading(true);
    setError(null);

    try {
      // Create optimistic message with unique ID
      const messageId = `temp-${Date.now()}-${Math.random()}`;
      const optimisticMessage: Message = {
        id: messageId,
        text,
        sender: user.name || 'You',
        type: 'user',
        status: 'sending',
        timestamps: {
          sentAt: new Date(),
        },
      };

      // Add optimistic message
      setMessages(prev => [...prev, optimisticMessage]);

      // Send via API
      const response = await sendChatMessage(text, {
        userName: user.name,
        userType: user.user_type,
      });

      // Update status to 'sent' on successful API response
      // The API service returns response.data, so response is the actual data object
      console.log('MessageContext - Full API response:', response);
      console.log('MessageContext - Response data:', response);
      console.log('MessageContext - Response success field:', response?.success);
      
      // Check if the response indicates success (backend returns status: "accepted")
      if (response && (response.success || response.status === 'accepted')) {
        console.log('MessageContext - API call successful, updating status to sent');
        setMessages(prev => prev.map(msg => 
          msg.id === messageId 
            ? { ...msg, status: 'sent' as const }
            : msg
        ));
      } else {
        console.log('MessageContext - API call failed, response:', response);
        console.log('MessageContext - Response conditions check:');
        console.log('  - response exists:', !!response);
        console.log('  - response.success:', response?.success);
        throw new Error('API call failed');
      }

      console.log('MessageContext - Message sent successfully');

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setError(errorMessage);
      
      console.error('MessageContext - Error sending message:', err);
      
      // Update optimistic message to failed status
      setMessages(prev => prev.map(msg => 
        msg.id.startsWith('temp-') 
          ? { ...msg, status: 'failed' as const }
          : msg
      ));
      
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [user?.web_user_id, user?.name, user?.user_type, sendChatMessage]);

  // Retry failed message
  const retryMessage = useCallback(async (messageId: string) => {
    const message = messages.find(m => m.id === messageId);
    if (!message || message.status !== 'failed') return;

    try {
      await sendMessage(message.text || '');
      
      // Remove the failed message
      setMessages(prev => prev.filter(msg => msg.id !== messageId));
    } catch (err) {
      console.error('Failed to retry message:', err);
    }
  }, [messages, sendMessage]);

  // Mark message as read
  const markAsRead = useCallback(async (messageId: string) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId 
        ? { ...msg, status: 'read' as const }
        : msg
    ));
  }, []);

  // Load more messages (for pagination)
  const loadMoreMessages = useCallback(async () => {
    // TODO: Implement pagination when API supports it
    setHasMoreMessages(false);
  }, []);

  // Add system message to chat
  const addSystemMessage = useCallback((text: string) => {
    if (!user?.web_user_id) return;

    const systemMessage: Message = {
      id: `system-${Date.now()}-${Math.random()}`,
      text,
      sender: 'system',
      type: 'notification',
      status: 'sent',
      timestamps: {
        sentAt: new Date(),
      },
    };

    setMessages(prev => [...prev, systemMessage]);
  }, [user?.web_user_id]);

  // Memoize the context value to prevent unnecessary re-renders
  const value = useMemo<MessageContextType>(() => ({
    messages,
    isLoading,
    isLoadingHistory,
    error,
    sendMessage,
    retryMessage,
    markAsRead,
    loadMoreMessages,
    hasMoreMessages,
    isTyping,
    setIsTyping,
    fetchMessageHistory,
    addSystemMessage,
  }), [
    messages,
    isLoading,
    isLoadingHistory,
    error,
    sendMessage,
    retryMessage,
    markAsRead,
    loadMoreMessages,
    hasMoreMessages,
    isTyping,
    fetchMessageHistory,
    addSystemMessage,
  ]);

  return (
    <MessageContext.Provider value={value}>
      {children}
    </MessageContext.Provider>
  );
}

export function useMessages() {
  const context = useContext(MessageContext);
  if (context === undefined) {
    throw new Error('useMessages must be used within a MessageProvider');
  }
  return context;
}
