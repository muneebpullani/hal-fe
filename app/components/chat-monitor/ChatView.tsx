import { useState } from 'react';
import { ChatHeader } from './ChatHeader';
import { MessageList } from './MessageList';
import { ChatInput } from '../common/ChatInput';
import { ChatDetailsDrawer } from './ChatDetailsDrawer';

interface ChatViewProps {
  chatId: string;
}

export function ChatView({ chatId }: ChatViewProps) {
  const [isDetailsCollapsed, setIsDetailsCollapsed] = useState(false);

  const handleToggleDetails = () => {
    setIsDetailsCollapsed(!isDetailsCollapsed);
  };

  return (
    <div className="h-full flex flex-col overflow-hidden bg-gray-50">
      {/* Main Chat Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat Messages Area */}
        <div className="flex-1 flex flex-col min-w-[400px]">
          <ChatHeader 
            chatId={chatId} 
            isDetailsCollapsed={isDetailsCollapsed}
            onToggleDetails={handleToggleDetails}
          />
          <MessageList chatId={chatId} />
          <ChatInput 
            onSendMessage={(message) => {
              console.log('Sending message:', message);
              // TODO: Implement message sending functionality
            }}
            disabled={false}
            isLoading={false}
          />
        </div>

        {/* Chat Details Sidebar */}
        <ChatDetailsDrawer 
          chatId={chatId}
          isCollapsed={isDetailsCollapsed}
          onToggleCollapse={handleToggleDetails}
        />
      </div>
    </div>
  );
}

