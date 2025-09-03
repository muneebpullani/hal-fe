import { useState } from 'react';
import { ChatList } from './ChatList';
import { ChatMessages } from './ChatMessages';
import { ChatDetails } from './ChatDetails';
import { useChatStats } from '../../hooks/chat/useChats';
import { useTenant } from '../../contexts/tenant/TenantProvider';
import { LoadingSpinner } from '../LoadingSpinner';
import type { Chat, ChatSnapshot } from '../../types/chat';

export function ChatInterface() {
  const { currentTenant } = useTenant();
  const [selectedChat, setSelectedChat] = useState<Chat | ChatSnapshot | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const { data: statsResponse, isLoading: isLoadingStats } = useChatStats(currentTenant?.id || '');

  const stats = statsResponse?.data;

  const handleChatSelect = (chat: Chat | ChatSnapshot) => {
    setSelectedChat(chat);
  };

  const handleCloseDetails = () => {
    setShowDetails(false);
  };

  // Type guard to check if object is ChatSnapshot
  function isChatSnapshot(chat: Chat | ChatSnapshot | null): chat is ChatSnapshot {
    return !!chat && 'chat_id' in chat;
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Header with Stats */}
      <div className="bg-white border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Chats</h1>
            <p className="text-sm text-gray-600">Manage customer conversations</p>
          </div>
          
          {isLoadingStats ? (
            <LoadingSpinner />
          ) : stats ? (
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{stats.active}</div>
                <div className="text-xs text-gray-500">Active</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{stats.pending}</div>
                <div className="text-xs text-gray-500">Pending</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
                <div className="text-xs text-gray-500">Total</div>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat List Sidebar */}
        <div className="w-96 bg-white border-r border-gray-200 flex flex-col">
          <ChatList
            selectedChatId={isChatSnapshot(selectedChat) ? selectedChat.chat_id : selectedChat?.id}
            onChatSelect={handleChatSelect}
            useSnapshots={true}
          />
        </div>

        {/* Chat Messages */}
        <div className="flex-1 flex flex-col">
          <ChatMessages chat={selectedChat} />
        </div>

        {/* Chat Details Panel */}
        {showDetails && selectedChat && (
          <ChatDetails
            chat={selectedChat}
            onClose={handleCloseDetails}
          />
        )}
      </div>

      {/* Floating Action Button for Details */}
      {selectedChat && !showDetails && (
        <button
          onClick={() => setShowDetails(true)}
          className="fixed bottom-6 right-6 bg-blue-600 text-white p-3 rounded-full shadow-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          title="Show chat details"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </button>
      )}
    </div>
  );
} 