import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { Badge } from '~/components/ui/badge';
import { Button } from '~/components/ui/button';
import { CheckCircle, Clock, Circle, Settings, Loader2, AlertCircle } from 'lucide-react';
import { useInfiniteChatSnapshots } from '~/hooks/chat/useChats';
import { ChatStatus } from '~/types/chat-snapshot-enums';
import type { ChatSnapshot } from '~/types/chat';

interface ChatHeaderProps {
  chatId: string;
  isDetailsCollapsed: boolean;
  onToggleDetails: () => void;
}

export function ChatHeader({ chatId, isDetailsCollapsed, onToggleDetails }: ChatHeaderProps) {
  const { data, isLoading, error } = useInfiniteChatSnapshots({});
  
  // Find the specific chat from all pages
  const chat: ChatSnapshot | undefined = data?.pages
    ?.flatMap(page => page.data || [])
    .find(c => c.chat_id === chatId);

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'web_chat': return '🌐';
      case 'whatsapp': return '📱';
      case 'instagram': return '📷';
      case 'messenger': return '💬';
      default: return '💬';
    }
  };

  const getStatusIcon = (status: ChatStatus) => {
    switch (status) {
      case ChatStatus.OPEN: return <CheckCircle className="w-4 h-4 text-green-500" />;
      case ChatStatus.RESOLVED: return <CheckCircle className="w-4 h-4 text-blue-500" />;
      default: return <Circle className="w-4 h-4 text-gray-500" />;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-4 border-b bg-white">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        <span className="ml-2 text-sm text-muted-foreground">Loading chat...</span>
      </div>
    );
  }

  if (error || !chat) {
    return (
      <div className="flex items-center justify-center p-4 border-b bg-white">
        <AlertCircle className="h-6 w-6 text-destructive" />
        <span className="ml-2 text-sm text-destructive">Chat not found</span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-between px-2 pt-1 pb-2 bg-white flex-shrink-0 rounded-xl mx-2 mt-2 border">
      <div className="flex items-center gap-2">
        <Avatar className="h-8 w-8">
          <AvatarFallback className="text-xs font-medium bg-primary text-primary-foreground">
            {chat.contact_snapshot.name 
              ? chat.contact_snapshot.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)
              : 'UC'
            }
          </AvatarFallback>
        </Avatar>
        <div>
          <h3 className="font-semibold text-sm">
            {chat.contact_snapshot.name || chat.contact_snapshot.phone_number || 'Unknown Contact'}
          </h3>
          <p className="text-xs text-muted-foreground">
            {chat.platform}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleDetails}
          className="h-8 w-8 p-0"
        >
          <Settings className="h-4 w-4" />
        </Button>
        <Badge variant="secondary" className="text-xs flex items-center gap-1">
          {getStatusIcon(chat.status)}
          {chat.status}
        </Badge>
        {chat.unread_count > 0 && (
          <Badge variant="destructive" className="text-xs h-5 w-5 p-0 flex items-center justify-center">
            {chat.unread_count}
          </Badge>
        )}
      </div>
    </div>
  );
}

