import { useState } from 'react';
import { Button } from '../ui/button';
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from '../ui/empty';
import { MessageCircle, Search, Camera } from 'lucide-react';
import { NewChatModal } from './NewChatModal';

interface ChatEmptyStateProps {
  type: 'snapshots' | 'regular';
  hasFilters?: boolean;
  onClearFilters?: () => void;
  onCreateChat?: () => void;
}

export function ChatEmptyState({ 
  type, 
  hasFilters = false, 
  onClearFilters,
  onCreateChat 
}: ChatEmptyStateProps) {
  const [showNewChatModal, setShowNewChatModal] = useState(false);

  const handleCreateChat = () => {
    if (onCreateChat) {
      onCreateChat();
    } else {
      setShowNewChatModal(true);
    }
  };

  if (hasFilters) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Search className="h-6 w-6" />
          </EmptyMedia>
          <EmptyTitle>No chats match your filters</EmptyTitle>
          <EmptyDescription>
            Try adjusting your search criteria or clear the filters to see all chats.
          </EmptyDescription>
        </EmptyHeader>
        {onClearFilters && (
          <EmptyContent>
            <Button 
              variant="outline" 
              onClick={onClearFilters}
            >
              Clear Filters
            </Button>
          </EmptyContent>
        )}
      </Empty>
    );
  }

  if (type === 'snapshots') {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyMedia variant="icon">
            <Camera className="h-6 w-6" />
          </EmptyMedia>
          <EmptyTitle>No chat snapshots yet</EmptyTitle>
          <EmptyDescription>
            Chat snapshots will appear here once customers start conversations with your business.
          </EmptyDescription>
        </EmptyHeader>
        <EmptyContent>
          <div className="text-sm text-muted-foreground">
            <p>Make sure your platforms are connected and active.</p>
          </div>
        </EmptyContent>
      </Empty>
    );
  }

  // Regular chats empty state
  return (
    <Empty>
      <EmptyHeader>
        <EmptyMedia variant="icon">
          <MessageCircle className="h-6 w-6" />
        </EmptyMedia>
        <EmptyTitle>No chats yet</EmptyTitle>
        <EmptyDescription>
          Start your first conversation or wait for customers to reach out to you.
        </EmptyDescription>
      </EmptyHeader>
      <EmptyContent>
        <Button onClick={handleCreateChat}>
          Start New Chat
        </Button>
        <div className="text-sm text-muted-foreground">
          <p>Connect your platforms to receive customer messages automatically.</p>
        </div>
      </EmptyContent>
      
      {showNewChatModal && (
        <NewChatModal 
          onClose={() => setShowNewChatModal(false)}
          onCreate={(data) => {
            console.log('Creating new chat:', data);
            setShowNewChatModal(false);
          }}
        />
      )}
    </Empty>
  );
}
