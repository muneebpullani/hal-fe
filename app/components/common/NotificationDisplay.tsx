import React from 'react';
import { Bell, MessageSquare, Users, Bot, Clock } from 'lucide-react';
import { TypingIndicator } from '~/components/chat/TypingIndicator';
import { MessageBubble } from '~/components/chat/MessageBubble';
import type { Message } from '~/types/chatbox/message';

export interface FCMNotificationData {
  type: string;
  scope?: string;
  tenant_id?: string;
  data?: {
    chat_id?: string;
    user_id?: string;
    timestamp?: number;
    tenant_id?: string;
    message_id?: string;
    platform?: string;
    content?: string;
    response?: string;
  };
  timestamp?: number;
}

export interface NotificationDisplayProps {
  notification: FCMNotificationData;
  platform: 'playground' | 'webchat' | 'dashboard';
  onDismiss?: () => void;
  className?: string;
  renderAsChat?: boolean; // New prop to render as chat components
}

// Convert FCM notification to Message format for MessageBubble
const convertToMessage = (notification: FCMNotificationData): Message => {
  const timestamp = notification.timestamp || notification.data?.timestamp || Date.now();
  const sentAt = new Date(timestamp * 1000);
  
  let content = notification.data?.content || notification.data?.response || '';
  
  // Try to extract content from nested event JSON if available
  if (!content && notification.data?.event) {
    try {
      const eventData = JSON.parse(notification.data.event);
      if (eventData.content) {
        content = eventData.content;
      }
    } catch (error) {
      console.warn('NotificationDisplay: Failed to parse event JSON:', error);
    }
  }
  
  return {
    id: notification.data?.message_id || `msg_${timestamp}`,
    text: content,
    type: notification.type === 'ai.message.text' ? 'ai' : 'notification',
    timestamp: timestamp,
    status: 'delivered',
    sender: notification.type === 'ai.message.text' ? 'HAL Assistant' : 'System',
    timestamps: {
      sentAt: sentAt,
      receivedAt: sentAt,
      deliveredAt: sentAt,
      readAt: sentAt
    },
    notificationData: notification.type !== 'ai.message.text' ? {
      title: getNotificationTitle(notification.type, notification.scope),
      description: getNotificationDescription(notification, 'playground')
    } : undefined
  };
};

const getNotificationIcon = (type: string, scope?: string) => {
  switch (type) {
    case 'message_received':
      return <MessageSquare className="h-4 w-4" />;
    case 'ai.message.text':
      return <Bot className="h-4 w-4" />;
    case 'typing.started':
    case 'typing.stopped':
      return <Clock className="h-4 w-4" />;
    case 'chat.created':
      return <Users className="h-4 w-4" />;
    default:
      return <Bell className="h-4 w-4" />;
  }
};

const getNotificationTitle = (type: string, scope?: string, platform?: string) => {
  switch (type) {
    case 'message_received':
      return scope === 'chat_monitor' ? 'New Message Received' : 'Message Received';
    case 'ai.message.text':
      return 'AI Response';
    case 'typing.started':
      return 'AI is typing...';
    case 'typing.stopped':
      return 'AI stopped typing';
    case 'chat.created':
      return 'New Chat Started';
    default:
      return 'Notification';
  }
};

const getNotificationDescription = (notification: FCMNotificationData, platform: string) => {
  const { type, data, scope } = notification;
  
  switch (type) {
    case 'message_received':
      if (scope === 'chat_monitor') {
        return `New message in ${data?.chat_id || 'chat'}`;
      }
      return 'You have a new message';
    
    case 'ai.message.text':
      return data?.content || data?.response || 'AI response received';
    
    case 'typing.started':
      return 'AI is composing a response...';
    
    case 'typing.stopped':
      return 'AI finished typing';
    
    case 'chat.created':
      return `New chat started: ${data?.chat_id || 'Unknown'}`;
    
    default:
      return `Event: ${type}`;
  }
};

const getPlatformColor = (platform: string) => {
  switch (platform) {
    case 'playground':
      return 'bg-blue-50 border-blue-200 text-blue-900';
    case 'webchat':
      return 'bg-green-50 border-green-200 text-green-900';
    case 'dashboard':
      return 'bg-purple-50 border-purple-200 text-purple-900';
    default:
      return 'bg-gray-50 border-gray-200 text-gray-900';
  }
};

const formatTimestamp = (timestamp?: number) => {
  if (!timestamp) return '';
  const date = new Date(timestamp * 1000);
  return date.toLocaleTimeString();
};

export function NotificationDisplay({ 
  notification, 
  platform, 
  onDismiss, 
  className = '',
  renderAsChat = false
}: NotificationDisplayProps) {
  // Handle typing events with TypingIndicator
  if (renderAsChat && (notification.type === 'typing.started' || notification.type === 'typing.stopped')) {
    return (
      <div className={className}>
        <TypingIndicator isVisible={notification.type === 'typing.started'} />
      </div>
    );
  }

  // Handle AI responses with MessageBubble
  if (renderAsChat && notification.type === 'ai.message.text') {
    const message = convertToMessage(notification);
    return (
      <div className={className}>
        <MessageBubble message={message} />
      </div>
    );
  }

  // Default notification display for other events
  const icon = getNotificationIcon(notification.type, notification.scope);
  const title = getNotificationTitle(notification.type, notification.scope, platform);
  const description = getNotificationDescription(notification, platform);
  const platformColor = getPlatformColor(platform);
  const timestamp = formatTimestamp(notification.timestamp || notification.data?.timestamp);

  return (
    <div className={`
      ${platformColor}
      border rounded-lg p-3 mb-2 shadow-sm
      ${className}
    `}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-0.5">
          {icon}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-medium truncate">
              {title}
            </h4>
            {timestamp && (
              <span className="text-xs opacity-75 ml-2">
                {timestamp}
              </span>
            )}
          </div>
          <p className="text-sm mt-1 break-words">
            {description}
          </p>
          {notification.data?.chat_id && (
            <p className="text-xs mt-1 opacity-75 font-mono">
              Chat: {notification.data.chat_id}
            </p>
          )}
        </div>
        {onDismiss && (
          <button
            onClick={onDismiss}
            className="flex-shrink-0 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <span className="sr-only">Dismiss</span>
            ×
          </button>
        )}
      </div>
    </div>
  );
}

// Hook for managing notification state
export function useNotificationDisplay() {
  const [notifications, setNotifications] = React.useState<FCMNotificationData[]>([]);

  const addNotification = React.useCallback((notification: FCMNotificationData) => {
    setNotifications(prev => [...prev, notification]);
  }, []);

  const removeNotification = React.useCallback((index: number) => {
    setNotifications(prev => prev.filter((_, i) => i !== index));
  }, []);

  const clearAllNotifications = React.useCallback(() => {
    setNotifications([]);
  }, []);

  return {
    notifications,
    addNotification,
    removeNotification,
    clearAllNotifications,
  };
}
