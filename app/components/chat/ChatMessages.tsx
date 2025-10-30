import { useState, useRef, useEffect } from 'react';
import { useChatMessages, useSendMessage, useMarkChatAsRead } from '../../hooks/chat/useChats';
import { useTenant } from '../../contexts/tenant/TenantProvider';
import { LoadingSpinner } from '../LoadingSpinner';
import type { Chat, ChatMessage, MessageSender } from '../../types/chat';
import type { ChatSnapshot } from '../../types/chat';
import { PlatformLabel } from '../common/PlatformLabel';

interface ChatMessagesProps {
  chat: Chat | ChatSnapshot | null;
}

export function ChatMessages({ chat }: ChatMessagesProps) {
  const { currentTenant } = useTenant();
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  // Type guard
  function isChatSnapshot(chat: Chat | ChatSnapshot | null): chat is ChatSnapshot {
    return !!chat && 'chat_id' in chat;
  }

  const { data: messagesResponse, isLoading: isLoadingMessages } = useChatMessages(
    currentTenant?.id || '',
    isChatSnapshot(chat) ? chat.chat_id : chat?.id || '',
    { enabled: !!(isChatSnapshot(chat) ? chat?.chat_id : chat?.id) }
  );

  const sendMessageMutation = useSendMessage(currentTenant?.id || '');
  const markAsReadMutation = useMarkChatAsRead(currentTenant?.id || '');

  const messages = messagesResponse?.data || [];

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Mark chat as read when opened
  useEffect(() => {
    if (isChatSnapshot(chat)) return; // skip mark as read for snapshots for now
    if (chat?.id && chat.unreadCount > 0) {
      markAsReadMutation.mutate(chat.id);
    }
  }, [chat]);

  // Focus the input after message is sent
  useEffect(() => {
    if (!sendMessageMutation.isPending && inputRef.current) {
      inputRef.current.focus();
    }
  }, [sendMessageMutation.isPending]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !chat?.id) return;

    try {
      await sendMessageMutation.mutateAsync({
        chatId: chat.id,
        data: { content: newMessage.trim() }
      });
      setNewMessage('');
      inputRef.current?.focus();
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getMessageAlignment = (sender: MessageSender) => {
    return sender === 'customer' ? 'justify-start' : 'justify-end';
  };

  const getMessageBubbleStyle = (sender: MessageSender) => {
    return sender === 'customer' 
      ? 'bg-gray-200 text-gray-900' 
      : 'bg-blue-600 text-white';
  };

  const getSenderName = (sender: MessageSender) => {
    switch (sender) {
      case 'customer': return isChatSnapshot(chat) ? chat.contact_snapshot.name || 'Customer' : chat?.customerName || 'Customer';
      case 'agent': return 'Agent';
      case 'ai': return 'AI Assistant';
      case 'system': return 'System';
      default: return 'Unknown';
    }
  };

  if (!chat) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <div className="text-6xl mb-4">💬</div>
          <h3 className="text-lg font-medium mb-2">Select a chat to start messaging</h3>
          <p className="text-sm">Choose a conversation from the sidebar to view messages</p>
        </div>
      </div>
    );
  }

  // --- Minimal header for ChatSnapshot ---
  if (isChatSnapshot(chat)) {
    return (
      <div className="flex-1 flex flex-col h-full">
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center space-x-3">
            <img
              src={chat.contact_snapshot.avatar_url || 'https://via.placeholder.com/40'}
              alt={chat.contact_snapshot.name || chat.contact_id}
              className="w-10 h-10 rounded-full"
            />
            <div className="flex-1">
              <h2 className="text-lg font-medium text-gray-900">{chat.contact_snapshot.name || chat.contact_id}</h2>
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span>{chat.platform}</span>
                <span>•</span>
                <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">{chat.status}</span>
              </div>
            </div>
          </div>
        </div>
        <div className="flex-1 flex items-center justify-center text-gray-400">
          <span>Chat history not loaded for snapshots.</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-full">
      {/* Chat Header */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center space-x-3">
          <img
            src={chat.customerAvatar || 'https://via.placeholder.com/40'}
            alt={chat.customerName}
            className="w-10 h-10 rounded-full"
          />
          <div className="flex-1">
            <h2 className="text-lg font-medium text-gray-900">{chat.customerName}</h2>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <PlatformLabel platform={chat.platform} />
              <span>•</span>
              <span className={`px-2 py-1 rounded-full text-xs ${
                chat.status === 'active' ? 'bg-green-100 text-green-800' :
                chat.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                'bg-gray-100 text-gray-800'
              }`}>
                {chat.status}
              </span>
              {chat.assignedTo && (
                <>
                  <span>•</span>
                  <span>Assigned to Agent</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {isLoadingMessages ? (
          <div className="flex items-center justify-center h-32">
            <LoadingSpinner />
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            <div className="text-4xl mb-2">💬</div>
            <p>No messages yet. Start the conversation!</p>
          </div>
        ) : (
          messages.map((message) => (
            <div key={message.id} className={`flex ${getMessageAlignment(message.sender)}`}>
              <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${getMessageBubbleStyle(message.sender)}`}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs opacity-75">{getSenderName(message.sender)}</span>
                  <span className="text-xs opacity-75">{formatTime(message.timestamp)}</span>
                </div>
                <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                {message.status && (
                  <div className="flex justify-end mt-1">
                    <span className="text-xs opacity-75">
                      {message.status === 'sent' && '✓'}
                      {message.status === 'delivered' && '✓✓'}
                      {message.status === 'read' && '✓✓'}
                      {message.status === 'failed' && '✗'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200 p-4">
        <form onSubmit={handleSendMessage} className="flex space-x-3">
          <div className="flex-1">
            <textarea
              ref={inputRef}
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type your message..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={1}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
            />
          </div>
          <button
            type="submit"
            disabled={!newMessage.trim() || sendMessageMutation.isPending}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sendMessageMutation.isPending ? (
              <LoadingSpinner size="sm" />
            ) : (
              'Send'
            )}
          </button>
        </form>
      </div>
    </div>
  );
} 