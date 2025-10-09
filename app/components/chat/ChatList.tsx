import { useState, useRef, useEffect } from 'react';
import { useChats, useUpdateChat, useAssignChat, useChatSnapshots, useInfiniteChatSnapshots } from '../../hooks/chat/useChats';
import { useTenant } from '../../contexts/tenant/TenantProvider';
import { useAuth } from '../../contexts/AuthContext';
import { LoadingSpinner } from '../LoadingSpinner';
import { ChatSearchBar } from './ChatSearchBar';
import { ChatSortAndView } from './ChatSortAndView';
import { ChatFilterPanel } from './ChatFilterPanel';
import { ChatQuickFilters } from './ChatQuickFilters';
import { ChatBulkActionsBar } from './ChatBulkActionsBar';
import { ChatListItem } from './ChatListItem';
import { NewChatModal } from './NewChatModal';
import { ChatListItemSnapshot } from './ChatListItemSnapshot';
import { ChatEmptyState } from './ChatEmptyState';
import type { Chat, ChatFilters, ChatStatus, ChatPlatform, ChatPriority, ChatSnapshot } from '../../types/chat';

interface ChatListProps {
  selectedChatId?: string;
  onChatSelect: (chat: Chat) => void;
  useSnapshots?: boolean;
}

type SortOption = 'date' | 'priority' | 'status' | 'unread';
type ViewMode = 'compact' | 'detailed';

export function ChatList({ selectedChatId, onChatSelect, useSnapshots = false }: ChatListProps) {
  const { currentTenant } = useTenant();
  const { user } = useAuth();
  const [filters, setFilters] = useState<ChatFilters>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState<'contact' | 'message'>('contact');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<SortOption>('date');
  const [viewMode, setViewMode] = useState<ViewMode>('detailed');
  const [selectedChats, setSelectedChats] = useState<Set<string>>(new Set());
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [showNewChatModal, setShowNewChatModal] = useState(false);

  const { data: chatsResponse, isLoading, error } = useChats(
    currentTenant?.tenant_id || '',
    { 
      ...filters, 
      search: searchTerm || undefined,
      searchType: searchType
    }
  );
  const updateChatMutation = useUpdateChat(currentTenant?.tenant_id || '');
  const assignChatMutation = useAssignChat(currentTenant?.tenant_id || '');

  // Build params for useChatSnapshots, only including query/search_type if set
  const snapshotParams: Record<string, any> = { ...filters };
  if (searchTerm) snapshotParams.query = searchTerm;
  if (searchType && searchType !== 'contact') snapshotParams.search_type = searchType;

  // Infinite scroll for snapshots
  const limit = 25;
  const {
    data: infiniteData,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading: isSnapshotsLoading,
    error: snapshotsError
  } = useSnapshots
    ? useInfiniteChatSnapshots(snapshotParams, limit)
    : { data: undefined, fetchNextPage: () => {}, hasNextPage: false, isFetchingNextPage: false, isLoading: false, error: undefined };

  const snapshotChats = infiniteData 
    ? infiniteData.pages
        .flatMap(page => {
          console.log('🔍 ChatList: Processing page:', page);
          return page?.data || [];
        })
        .filter(chat => {
          if (!chat || !chat.chat_id) {
            console.warn('🔍 ChatList: Filtering out invalid chat:', chat);
            return false;
          }
          return true;
        })
    : [];
  
  console.log('🔍 ChatList: Final snapshotChats:', snapshotChats);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) {
        fetchNextPage();
      }
    });
    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }
    return () => {
      if (sentinelRef.current) {
        observer.unobserve(sentinelRef.current);
      }
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  let chats = chatsResponse?.data || [];

  // Sort chats
  chats = [...chats].sort((a, b) => {
    switch (sortBy) {
      case 'date':
        return new Date(b.lastMessageAt || b.updatedAt).getTime() - new Date(a.lastMessageAt || a.updatedAt).getTime();
      case 'priority':
        const priorityOrder = { urgent: 4, high: 3, medium: 2, low: 1 };
        return priorityOrder[b.priority] - priorityOrder[a.priority];
      case 'status':
        const statusOrder = { active: 4, pending: 3, resolved: 2, closed: 1, archived: 0 };
        return statusOrder[b.status] - statusOrder[a.status];
      case 'unread':
        return b.unreadCount - a.unreadCount;
      default:
        return 0;
    }
  });

  const handleStatusFilter = (status: ChatStatus) => {
    setFilters(prev => ({
      ...prev,
      status: prev.status?.includes(status)
        ? prev.status.filter(s => s !== status)
        : [...(prev.status || []), status]
    }));
  };

  const handlePlatformFilter = (platform: ChatPlatform) => {
    setFilters(prev => ({
      ...prev,
      platform: prev.platform?.includes(platform)
        ? prev.platform.filter(p => p !== platform)
        : [...(prev.platform || []), platform]
    }));
  };

  const handleQuickFilter = (filterType: string) => {
    switch (filterType) {
      case 'my-chats':
        setFilters(prev => ({ ...prev, assignedTo: user?.id }));
        break;
      case 'unassigned':
        setFilters(prev => ({ ...prev, assignedTo: 'unassigned' }));
        break;
      case 'unread':
        setFilters(prev => ({ ...prev, unreadOnly: true }));
        break;
      case 'high-priority':
        setFilters(prev => ({ ...prev, priority: ['high', 'urgent'] }));
        break;
      case 'clear':
        setFilters({});
        break;
    }
  };

  const handleChatSelect = (chat: Chat, event: React.MouseEvent) => {
    if (event.ctrlKey || event.metaKey) {
      // Multi-select mode
      const newSelected = new Set(selectedChats);
      if (newSelected.has(chat.id)) {
        newSelected.delete(chat.id);
      } else {
        newSelected.add(chat.id);
      }
      setSelectedChats(newSelected);
      setShowBulkActions(newSelected.size > 0);
    } else {
      // Single select mode
      setSelectedChats(new Set());
      setShowBulkActions(false);
      onChatSelect(chat);
    }
  };

  const handleBulkAction = async (action: string) => {
    const chatIds = Array.from(selectedChats);
    try {
      switch (action) {
        case 'assign-to-me':
          await Promise.all(chatIds.map(chatId => 
            assignChatMutation.mutateAsync({
              chatId,
              data: { agentId: user?.id || '' }
            })
          ));
          break;
        case 'close':
          await Promise.all(chatIds.map(chatId => 
            updateChatMutation.mutateAsync({
              chatId,
              data: { status: 'closed' }
            })
          ));
          break;
      }
      setSelectedChats(new Set());
      setShowBulkActions(false);
    } catch (error) {
      console.error('Bulk action failed:', error);
    }
  };

  const getStatusColor = (status: ChatStatus) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-blue-100 text-blue-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      case 'archived': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: ChatPriority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPlatformIcon = (platform: ChatPlatform) => {
    switch (platform) {
      case 'whatsapp': return '💬';
      case 'instagram': return '📷';
      case 'facebook': return '📘';
      case 'telegram': return '📱';
      case 'web': return '🌐';
      case 'email': return '📧';
      default: return '💬';
    }
  };

  // Placeholder for creating a new chat
  const handleCreateNewChat = async ({ platform, contact, message }: { platform: string; contact: string; message: string }) => {
    // TODO: Call backend API to create chat and send message
    // After success, refresh chat list and select the new chat
    setShowNewChatModal(false);
  };

  // Utility to format UNIX timestamp to readable time
  function formatTime(ts?: number) {
    if (!ts) return '';
    const date = new Date(ts * 1000);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  if (useSnapshots) {
    if (isSnapshotsLoading) {
      return (
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner />
        </div>
      );
    }
    if (snapshotsError) {
      return (
        <div className="flex flex-col items-center justify-center h-64 p-8 text-center">
          <div className="w-16 h-16 mb-4 rounded-full bg-red-100 flex items-center justify-center">
            <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading chat snapshots</h3>
          <p className="text-gray-500 mb-4 max-w-sm">
            There was a problem loading your chat snapshots. Please try refreshing the page.
          </p>
          <button 
            onClick={() => window.location.reload()} 
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Refresh Page
          </button>
        </div>
      );
    }
    if (!snapshotChats.length) {
      const hasFilters = Object.keys(filters).length > 0 || !!searchTerm;
      return (
        <ChatEmptyState 
          type="snapshots" 
          hasFilters={hasFilters}
          onClearFilters={() => {
            setFilters({});
            setSearchTerm('');
          }}
        />
      );
    }
    return (
      <div className="h-full flex flex-col">
        {/* Search Bar and Controls */}
        <div className="p-4 pb-0 border-gray-200">
          <ChatSearchBar
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            searchType={searchType}
            setSearchType={setSearchType}
          />
          <div className="flex items-center justify-between mb-2">
            <ChatSortAndView
              sortBy={sortBy}
              setSortBy={setSortBy}
              viewMode={viewMode}
              setViewMode={setViewMode}
            />
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setShowFilters(f => !f)}
                className={`p-2 rounded-md border focus:outline-none focus:ring-1 focus:ring-gray-300 ${
                  showFilters 
                    ? 'bg-gray-100 border-gray-300 text-gray-600' 
                    : 'bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200'
                }`}
                aria-label="Toggle filters"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                </svg>
              </button>
              <button
                onClick={() => setShowNewChatModal(true)}
                className="p-2 bg-primary border border-primary/50 text-white rounded-md hover:brightness-90 focus:outline-none focus:ring-2 focus:ring-primary/80"
                title="New Chat"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                </svg>
              </button>
            </div>
          </div>
          {showFilters && (
            <ChatFilterPanel
              showFilters={showFilters}
              filters={filters}
              handleStatusFilter={handleStatusFilter}
              handlePlatformFilter={handlePlatformFilter}
              getStatusColor={getStatusColor}
              getPlatformIcon={getPlatformIcon}
            />
          )}
          <ChatQuickFilters handleQuickFilter={handleQuickFilter} />
        </div>
        {/* Bulk Actions */}
        {showBulkActions && (
          <ChatBulkActionsBar
            selectedCount={selectedChats.size}
            onAssignToMe={() => handleBulkAction('assign-to-me')}
            onClose={() => handleBulkAction('close')}
            onCancel={() => {
              setSelectedChats(new Set());
              setShowBulkActions(false);
            }}
          />
        )}
        {/* Chat List */}
        <div className="flex-1 overflow-y-auto">
          <ul>
            {snapshotChats.map((chat: ChatSnapshot) => {
              if (!chat || !chat.chat_id) {
                console.warn('🔍 ChatList: Skipping invalid chat in render:', chat);
                return null;
              }
              return (
              <li key={chat.chat_id}>
                <ChatListItemSnapshot
                  chat={chat}
                  selected={selectedChatId === chat.chat_id}
                  bulkMode={showBulkActions}
                  checked={selectedChats.has(chat.chat_id)}
                  onSelect={(c, e) => {
                    if (e.ctrlKey || e.metaKey) {
                      const newSelected = new Set(selectedChats);
                      if (newSelected.has(chat.chat_id)) {
                        newSelected.delete(chat.chat_id);
                      } else {
                        newSelected.add(chat.chat_id);
                      }
                      setSelectedChats(newSelected);
                      setShowBulkActions(newSelected.size > 0);
                    } else {
                      setSelectedChats(new Set());
                      setShowBulkActions(false);
                      onChatSelect(chat as any);
                    }
                  }}
                  getStatusColor={getStatusColor}
                  getPriorityColor={getPriorityColor}
                  getPlatformIcon={getPlatformIcon}
                  viewMode={viewMode}
                />
              </li>
              );
            })}
          </ul>
          <div ref={sentinelRef} />
          {isFetchingNextPage && (
            <div className="flex items-center justify-center py-4">
              <LoadingSpinner />
            </div>
          )}
        </div>
        {/* New Chat Modal */}
        {showNewChatModal && (
          <NewChatModal
            onClose={() => setShowNewChatModal(false)}
            onCreate={handleCreateNewChat}
          />
        )}
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-64 p-8 text-center">
        <div className="w-16 h-16 mb-4 rounded-full bg-red-100 flex items-center justify-center">
          <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">Error loading chats</h3>
        <p className="text-gray-500 mb-4 max-w-sm">
          There was a problem loading your chats. Please try refreshing the page.
        </p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          Refresh Page
        </button>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Search Bar and Controls */}
      <div className="p-4 pb-0 border-gray-200">
        <ChatSearchBar
          searchTerm={searchTerm}
          setSearchTerm={setSearchTerm}
          searchType={searchType}
          setSearchType={setSearchType}
        />
        <div className="flex items-center justify-between mb-2">
          <ChatSortAndView
            sortBy={sortBy}
            setSortBy={setSortBy}
            viewMode={viewMode}
            setViewMode={setViewMode}
          />
          <div className="flex items-center space-x-1">
            <button
              onClick={() => setShowFilters(f => !f)}
              className={`p-2 rounded-md border focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                showFilters 
                  ? 'bg-blue-100 border-blue-300 text-blue-600' 
                  : 'bg-gray-100 border-gray-300 text-gray-600 hover:bg-gray-200'
              }`}
              aria-label="Toggle filters"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
              </svg>
            </button>
            <button
              onClick={() => setShowNewChatModal(true)}
              className="p-2 bg-green-100 border border-green-300 text-green-600 rounded-md hover:bg-green-200 focus:outline-none focus:ring-2 focus:ring-green-500"
              title="New Chat"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </button>
          </div>
        </div>
        <ChatFilterPanel
          showFilters={showFilters}
          filters={filters}
          handleStatusFilter={handleStatusFilter}
          handlePlatformFilter={handlePlatformFilter}
          getStatusColor={getStatusColor}
          getPlatformIcon={getPlatformIcon}
        />
        <ChatQuickFilters handleQuickFilter={handleQuickFilter} />
      </div>
      {/* Bulk Actions */}
      {showBulkActions && (
        <ChatBulkActionsBar
          selectedCount={selectedChats.size}
          onAssignToMe={() => handleBulkAction('assign-to-me')}
          onClose={() => handleBulkAction('close')}
          onCancel={() => {
            setSelectedChats(new Set());
            setShowBulkActions(false);
          }}
        />
      )}
      {/* Chat List */}
      <div className="flex-1 overflow-y-auto">
        {chats.length === 0 ? (
          <ChatEmptyState 
            type="regular" 
            hasFilters={Object.keys(filters).length > 0 || !!searchTerm}
            onClearFilters={() => {
              setFilters({});
              setSearchTerm('');
            }}
          />
        ) : (
          <div>
            {chats.map((chat) => (
              <ChatListItem
                key={chat.id}
                chat={chat}
                selected={selectedChatId === chat.id}
                bulkMode={showBulkActions}
                checked={selectedChats.has(chat.id)}
                onSelect={handleChatSelect}
                getStatusColor={getStatusColor}
                getPriorityColor={getPriorityColor}
                getPlatformIcon={getPlatformIcon}
                viewMode={viewMode}
              />
            ))}
          </div>
        )}
      </div>
      {/* New Chat Modal */}
      {showNewChatModal && (
        <NewChatModal
          onClose={() => setShowNewChatModal(false)}
          onCreate={handleCreateNewChat}
        />
      )}
    </div>
  );
} 