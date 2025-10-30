import { useState, useEffect } from 'react';
import { ChatList, ChatView } from '~/components/chat-monitor';
import { NotificationToast } from '~/components/chat-monitor/NotificationToast';
import { useMonitorFCM } from '~/hooks/fcm/useMonitorFCM';
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '~/components/ui/resizable';
import { Combobox, type ComboboxOption } from '~/components/ui/combobox';
import { createMetaByKey } from '../lib/utils/page-titles';

export const meta = createMetaByKey('CHAT_MONITOR');
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from '~/components/ui/empty';
import { MessageSquare } from 'lucide-react';
import type { PlatformType } from '~/types/platforms';

export default function ChatMonitor() {
  const [selectedChat, setSelectedChat] = useState<string | null>(null);
  const [platformFilter, setPlatformFilter] = useState<PlatformType | 'all'>('all');
  const [chats, setChats] = useState<any[]>([]);
  const [isTyping, setIsTyping] = useState(false);

  // FCM integration for real-time updates
  const { currentChatId, currentChannelType, currentPlatform } = useMonitorFCM({
    onMessage: (messageData, incomingChatId, incomingChannelType) => {
      console.log('📨 Monitor: Received new message:', messageData);
      if (!currentChatId || currentChatId === incomingChatId) {
        setChats(prev => updateChatMessages(prev, incomingChatId, messageData));
      }
    },
    onTyping: (typing, incomingChatId) => {
      console.log('⌨️ Monitor: Typing indicator:', typing);
      if (!currentChatId || currentChatId === incomingChatId) {
        setIsTyping(typing);
      }
    },
    onChatFocus: (incomingChatId, incomingChannelType) => {
      console.log('🎯 Monitor: Chat focus requested:', incomingChatId);
      setSelectedChat(incomingChatId);
    },
    onNewChat: (incomingChatId, incomingChannelType, incomingPlatform) => {
      console.log('🆕 Monitor: New chat detected:', { incomingChatId, incomingChannelType, incomingPlatform });
      setChats(prev => [...prev, { 
        chatId: incomingChatId, 
        channelType: incomingChannelType, 
        platform: incomingPlatform 
      }]);
    }
  });

  // Helper function to update chat messages
  const updateChatMessages = (chats: any[], chatId: string, messageData: any) => {
    return chats.map(chat => 
      chat.chatId === chatId 
        ? { ...chat, messages: [...(chat.messages || []), messageData] }
        : chat
    );
  };

  const platformOptions: ComboboxOption[] = [
    { value: 'all', label: 'All Platforms' },
    { value: 'web_chat', label: 'Web Chat' },
    { value: 'whatsapp', label: 'WhatsApp' },
    { value: 'instagram', label: 'Instagram' },
    { value: 'messenger', label: 'Messenger' },
  ];

  return (
    <div className="space-y-2 h-[calc(100vh-5rem)] flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0">
        <div className="flex items-center justify-between">
          {/* Platform Selection */}
          <div className="flex items-center gap-2">
            <Combobox
              options={platformOptions}
              value={platformFilter}
              onValueChange={setPlatformFilter}
              placeholder="All Platforms"
              searchPlaceholder="Search platforms..."
              emptyText="No platform found."
              contentClassName="w-[200px]"
              triggerClassName="h-9 bg-white border-0 rounded-lg text-base font-medium hover:bg-gray-100 transition-colors shadow-sm px-3 py-2"
            />
          </div>
        </div>
      </div>

      {/* Main Content with Resizable Panels */}
      <div className="flex-1 flex overflow-hidden border rounded-lg min-w-[1000px]">
        {/* Left Panel - Chat List */}
        <div className="w-80 min-w-[300px] max-w-[400px] border-r flex-shrink-0">
          <ChatList 
            selectedChat={selectedChat} 
            onChatSelect={setSelectedChat}
            platformFilter={platformFilter}
          />
        </div>

        {/* Right Panel - Chat View */}
        <div className="flex-1 flex-shrink-0 min-w-[600px]">
          {selectedChat ? (
            <ChatView chatId={selectedChat} />
          ) : (
            <div className="flex-1 flex items-center justify-center bg-gray-50 h-full p-8">
              <Empty>
                <EmptyHeader>
                  <EmptyMedia variant="icon">
                    <MessageSquare className="h-12 w-12" />
                  </EmptyMedia>
                  <EmptyTitle>Select a chat to view</EmptyTitle>
                  <EmptyDescription>
                    Choose a conversation from the list to start monitoring
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </div>
          )}
        </div>
      </div>
      
      {/* Notification Toast System */}
      <NotificationToast />
    </div>
  );
}