import { Button } from '~/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Badge } from '~/components/ui/badge';
import { Avatar, AvatarFallback } from '~/components/ui/avatar';
import { ScrollArea } from '~/components/ui/scroll-area';
import { ChevronLeft, ChevronRight, User, Clock, MessageSquare, Tag, Settings, Phone, Mail, Bot, UserCheck } from 'lucide-react';
import { useInfiniteChatSnapshots } from '~/hooks/chat/useChats';
import { useWebChatSession } from '~/hooks/chat/useWebChatMessageHistory';
import { ChatStatus, ChatHandler } from '~/types/chat-snapshot-enums';
import type { ChatSnapshot } from '~/types/chat';

interface ChatDetailsDrawerProps {
  chatId: string;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
}

export function ChatDetailsDrawer({ chatId, isCollapsed, onToggleCollapse }: ChatDetailsDrawerProps) {
  const { data, isLoading, error } = useInfiniteChatSnapshots({});
  
  // Find the specific chat from all pages
  const chat: ChatSnapshot | undefined = data?.pages
    ?.flatMap(page => page.data || [])
    .find(c => c.chat_id === chatId);

  // Check if this is a webchat session and get session info
  const isWebChatSession = chatId.startsWith('web_') || chat?.platform === 'web_chat';
  const { data: webChatSessionData } = useWebChatSession(isWebChatSession ? chatId : '');

  const getStatusColor = (status: ChatStatus) => {
    switch (status) {
      case ChatStatus.OPEN: return 'text-green-600 bg-green-50';
      case ChatStatus.RESOLVED: return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getHandlerColor = (handler: ChatHandler) => {
    switch (handler) {
      case ChatHandler.AI: return 'text-purple-600 bg-purple-50';
      case ChatHandler.HUMAN_AGENT: return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatTimestamp = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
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

  return (
    <div className={`bg-white border-l flex flex-col transition-all duration-300 ease-in-out flex-shrink-0 ${
      isCollapsed ? 'w-12' : 'w-80'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b flex-shrink-0">
        {!isCollapsed && (
          <div className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            <h2 className="font-semibold text-sm">Chat Details</h2>
          </div>
        )}
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggleCollapse}
          className="h-8 w-8 p-0 ml-auto"
        >
          {isCollapsed ? <ChevronLeft className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </Button>
      </div>
      
      {/* Content */}
      {!isCollapsed && (
        <ScrollArea className="flex-1">
          {isLoading ? (
            <div className="flex items-center justify-center h-full p-4">
              <div className="text-center">
                <div className="mx-auto h-8 w-8 text-muted-foreground mb-2">
                  <svg className="animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                </div>
                <p className="text-sm text-muted-foreground">Loading chat details...</p>
              </div>
            </div>
          ) : error || !chat ? (
            <div className="flex items-center justify-center h-full p-4">
              <div className="text-center">
                <div className="mx-auto h-8 w-8 text-muted-foreground mb-2">
                  <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <p className="text-sm text-muted-foreground">No chat details available</p>
              </div>
            </div>
          ) : (
            <div className="p-4 space-y-4">
              {/* Contact Information */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Contact Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="text-xs font-medium bg-primary text-primary-foreground">
                        {getContactInitials(chat.contact_snapshot.name || 'Unknown')}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-medium text-sm">
                        {chat.contact_snapshot.name || 'Unknown Contact'}
                      </p>
                      {chat.contact_snapshot.phone_number && (
                        <div className="flex items-center gap-1 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" />
                          {chat.contact_snapshot.phone_number}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Chat Status */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Chat Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Status</span>
                    <Badge className={`text-xs ${getStatusColor(chat.status)}`}>
                      {chat.status}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Handler</span>
                    <Badge className={`text-xs ${getHandlerColor(chat.handled_by)}`}>
                      {chat.handled_by === ChatHandler.AI ? (
                        <>
                          <Bot className="h-3 w-3 mr-1" />
                          AI
                        </>
                      ) : (
                        <>
                          <UserCheck className="h-3 w-3 mr-1" />
                          Human Agent
                        </>
                      )}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Unread Messages</span>
                    <span className="text-sm font-medium">{chat.unread_count}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Platform</span>
                    <Badge variant="outline" className="text-xs">
                      {chat.platform}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              {/* Session Information */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    Session Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Created</span>
                    <span className="text-sm font-medium">{formatTimestamp(chat.created_at)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Last Updated</span>
                    <span className="text-sm font-medium">{formatTimestamp(chat.updated_at)}</span>
                  </div>
                  {chat.last_active && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Last Active</span>
                      <span className="text-sm font-medium">{formatTimestamp(chat.last_active)}</span>
                    </div>
                  )}
                  {chat.assigned_to && (
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">Assigned To</span>
                      <span className="text-sm font-medium">{chat.assigned_to}</span>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Last Message */}
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" />
                    Last Message
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Sender</span>
                    <Badge variant="outline" className="text-xs">
                      {chat.last_message.sender}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Type</span>
                    <Badge variant="outline" className="text-xs">
                      {chat.last_message.type}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Time</span>
                    <span className="text-sm font-medium">{formatTimestamp(chat.last_message.timestamp)}</span>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground block mb-1">Content</span>
                    <p className="text-sm bg-muted p-2 rounded text-xs">
                      {chat.last_message.content}
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Tags */}
              {chat.tags && chat.tags.length > 0 && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Tag className="h-4 w-4" />
                      Tags
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-1">
                      {chat.tags.map((tag) => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Web Chat Session Info */}
              {isWebChatSession && webChatSessionData?.data && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <Bot className="h-4 w-4" />
                      Web Chat Session
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Status:</span>
                      <Badge variant={webChatSessionData.data.status === 'active' ? 'default' : 'secondary'}>
                        {webChatSessionData.data.status}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">User Type:</span>
                      <Badge variant={webChatSessionData.data.user_type === 'registered' ? 'default' : 'outline'}>
                        {webChatSessionData.data.user_type}
                      </Badge>
                    </div>
                    
                    <div className="space-y-1">
                      <span className="text-sm font-medium">Session ID:</span>
                      <div className="text-xs font-mono bg-muted p-2 rounded">
                        {webChatSessionData.data.session_id}
                      </div>
                    </div>
                    
                    <div className="space-y-1">
                      <span className="text-sm font-medium">User ID:</span>
                      <div className="text-xs font-mono bg-muted p-2 rounded">
                        {webChatSessionData.data.user_id}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Messages:</span>
                      <span className="text-sm">{webChatSessionData.data.message_count || 0}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Created:</span>
                      <span className="text-sm">{new Date(webChatSessionData.data.created_at * 1000).toLocaleString()}</span>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">Last Active:</span>
                      <span className="text-sm">{new Date(webChatSessionData.data.last_active * 1000).toLocaleString()}</span>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Notes */}
              {chat.notes && (
                <Card>
                  <CardHeader className="pb-3">
                    <CardTitle className="text-sm flex items-center gap-2">
                      <MessageSquare className="h-4 w-4" />
                      Notes
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">{chat.notes}</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </ScrollArea>
      )}
    </div>
  );
}