import { useState, useMemo } from 'react';
import { Input } from '~/components/ui/input';
import { Badge } from '~/components/ui/badge';
import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { ScrollArea } from '~/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '~/components/ui/select';
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { Search, Loader2, AlertCircle, MessageSquare } from 'lucide-react';
import { useRealtimeChats } from '~/hooks/chat/useRealtimeChats';
import { ChatStatus } from '~/types/chat-snapshot-enums';
import type { ChatSnapshot } from '~/types/chat';

interface ChatListProps {
  selectedChat: string | null;
  onChatSelect: (chatId: string) => void;
  platformFilter: string;
}

export function ChatList({ selectedChat, onChatSelect, platformFilter }: ChatListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<ChatStatus | 'all'>('all');

  // Fetch chat snapshots with infinite scroll and real-time updates
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
    error,
  } = useRealtimeChats({
    ...(searchQuery && { search: searchQuery }),
    ...(statusFilter !== 'all' && { status: statusFilter }),
    // Only include platform filter if a specific platform is selected
    ...(platformFilter !== 'all' && { platform: platformFilter }),
  });

  // Flatten all pages of chat snapshots
  const allChats = useMemo(() => {
    if (!data?.pages) return [];
    return data.pages.flatMap(page => page.data || []);
  }, [data]);

  // Filter chats based on search and filters
  const filteredChats = useMemo(() => {
    return allChats.filter(chat => {
      const matchesSearch = !searchQuery || 
        chat.contact_snapshot.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        chat.contact_snapshot.phone_number?.includes(searchQuery) ||
        chat.last_message.content.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === 'all' || chat.status === statusFilter;
      
      // Handle platform filtering - web_chat needs special handling since backend doesn't support it
      let matchesPlatform = true;
      if (platformFilter !== 'all') {
        if (platformFilter === 'web_chat') {
          matchesPlatform = chat.platform === 'web_chat';
        } else {
          matchesPlatform = chat.platform === platformFilter;
        }
      }

      return matchesSearch && matchesStatus && matchesPlatform;
    });
  }, [allChats, searchQuery, statusFilter, platformFilter]);

  const getStatusColor = (status: ChatStatus) => {
    switch (status) {
      case ChatStatus.OPEN: return 'bg-green-500';
      case ChatStatus.RESOLVED: return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const formatTime = (timestamp: number) => {
    // Handle both Unix timestamp (seconds) and JavaScript timestamp (milliseconds)
    const timestampMs = timestamp < 10000000000 ? timestamp * 1000 : timestamp;
    const now = Date.now();
    const diff = now - timestampMs;
    
    // Handle negative differences (future timestamps)
    if (diff < 0) return 'now';
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 365) return `${days}d ago`;
    
    // For very old timestamps, show years
    const years = Math.floor(days / 365);
    return `${years}y ago`;
  };

  const truncateMessage = (message: string, maxLength: number = 50) => {
    if (message.length <= maxLength) return message;
    return message.substring(0, maxLength) + '...';
  };

  const getContactInitials = (name: string) => {
    if (!name || name === 'Unknown') return 'UC';
    
    const words = name.trim().split(' ').filter(word => word.length > 0);
    
    if (words.length === 0) return 'UC';
    if (words.length === 1) {
      const word = words[0];
      return word.length >= 2 ? word.slice(0, 2).toUpperCase() : word.toUpperCase() + 'C';
    }
    
    // Multiple words - take first letter of first two words
    return words.slice(0, 2).map(word => word[0]).join('').toUpperCase();
  };

  const handleLoadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* Search and Filters */}
      <div className="p-2 space-y-2 flex-shrink-0">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
          <Input
            placeholder="Search chats..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-8"
          />
        </div>

        <Select
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value as ChatStatus | 'all')}
        >
          <SelectTrigger className="h-8">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value={ChatStatus.OPEN}>Open</SelectItem>
            <SelectItem value={ChatStatus.RESOLVED}>Resolved</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Chat List */}
      <ScrollArea className="flex-1">
        <div className="px-3 pb-1 space-y-0.5">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="ml-2 text-sm text-muted-foreground">Loading chats...</span>
            </div>
          ) : error ? (
            <div className="flex items-center justify-center py-8">
              <AlertCircle className="h-6 w-6 text-destructive" />
              <span className="ml-2 text-sm text-destructive">Failed to load chats</span>
            </div>
          ) : filteredChats.length === 0 ? (
            <div className="flex items-center justify-center py-8 px-4">
              <Empty className="border-none bg-transparent p-4">
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <MessageSquare className="h-8 w-8" />
                  </EmptyMedia>
                  <EmptyTitle>No chats found</EmptyTitle>
                  <EmptyDescription>
                    {searchQuery || statusFilter !== 'all' || platformFilter !== 'all'
                      ? 'No chats match your current filters. Try adjusting your search or filters.'
                      : 'No chats are available yet. New conversations will appear here.'}
                  </EmptyDescription>
                </EmptyHeader>
                <EmptyContent>
                  {(searchQuery || statusFilter !== 'all' || platformFilter !== 'all') && (
                    <button
                      onClick={() => {
                        setSearchQuery('');
                        setStatusFilter('all');
                      }}
                      className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                    >
                      Clear filters
                    </button>
                  )}
                </EmptyContent>
              </Empty>
            </div>
          ) : (
            <>
              {filteredChats.map((chat) => (
                <div
                  key={chat.chat_id}
                  onClick={() => onChatSelect(chat.chat_id)}
                  className={`flex items-start gap-2 p-2 rounded-lg cursor-pointer transition-colors hover:bg-gray-100 active:bg-gray-200 ${
                    selectedChat === chat.chat_id ? 'bg-gray-100' : ''
                  }`}
                >
                  <Avatar className="h-8 w-8 flex-shrink-0">
                    <AvatarFallback className="text-xs font-medium bg-primary text-primary-foreground">
                      {getContactInitials(chat.contact_snapshot.name || 'Unknown')}
                    </AvatarFallback>
                  </Avatar>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h4 className="font-medium text-sm truncate">
                        {chat.contact_snapshot.name || chat.contact_snapshot.phone_number || 'Unknown Contact'}
                      </h4>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className={`w-2 h-2 rounded-full ${getStatusColor(chat.status)}`} />
                        <span className="text-xs text-muted-foreground">
                          {formatTime(chat.last_message.timestamp)}
                        </span>
                      </div>
                    </div>
                    
                    <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                      {truncateMessage(chat.last_message.content, 60)}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <Badge variant="secondary" className="text-xs">
                        {chat.platform}
                      </Badge>
                      {chat.unread_count > 0 && (
                        <Badge variant="default" className="text-xs h-5 w-5 p-0 flex items-center justify-center">
                          {chat.unread_count}
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Load More Button */}
              {hasNextPage && (
                <div className="pt-2">
                  <button
                    onClick={handleLoadMore}
                    disabled={isFetchingNextPage}
                    className="w-full py-2 px-3 text-sm text-muted-foreground hover:text-foreground transition-colors rounded-md hover:bg-accent"
                  >
                    {isFetchingNextPage ? (
                      <div className="flex items-center justify-center">
                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                        Loading more...
                      </div>
                    ) : (
                      'Load more chats'
                    )}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

