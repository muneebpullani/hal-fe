import React from 'react';
import { Avatar } from '../common/Avatar';
import { PlatformLabel } from '../common/PlatformLabel';
import type { Chat, ChatStatus, ChatPriority, ChatPlatform } from '../../types/chat';

interface ChatListItemProps {
  chat: Chat;
  selected: boolean;
  bulkMode: boolean;
  checked: boolean;
  onSelect: (chat: Chat, event: React.MouseEvent) => void;
  getStatusColor: (status: ChatStatus) => string;
  getPriorityColor: (priority: ChatPriority) => string;
  getPlatformIcon: (platform: ChatPlatform) => string;
  viewMode: 'compact' | 'detailed';
}

export function ChatListItem({
  chat,
  selected,
  bulkMode,
  checked,
  onSelect,
  getStatusColor,
  getPriorityColor,
  getPlatformIcon,
  viewMode,
}: ChatListItemProps) {
  console.log('Avatar name:', chat.customerName);
  return (
    <div
      onClick={(e) => onSelect(chat, e)}
      className={`chat-item ${selected ? 'chat-item-selected' : ''} ${checked ? 'bg-yellow-50 border-r-2 border-yellow-500' : ''}`}
    >
      <div className="flex items-start space-x-3">
        {bulkMode && (
          <div className="flex-shrink-0 mt-1">
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onSelect(chat, { ctrlKey: true } as any)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
          </div>
        )}
        <div className="flex-shrink-0">
          <Avatar name={chat.customerName} src={chat.customerAvatar} size={40} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900 truncate">
              {chat.customerName}
            </h3>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">
                <PlatformLabel platform={chat.platform} />
              </span>
              {chat.unreadCount > 0 && (
                <span className="bg-primary text-white text-xs rounded-full px-1 py-0.5 min-w-[20px] text-center">
                  {chat.unreadCount}
                </span>
              )}
            </div>
          </div>
          <p
            className={
              viewMode === 'detailed'
                ? 'text-sm text-gray-600 truncate mt-1'
                : 'text-xs text-gray-500 truncate'
            }
          >
            {chat.lastMessage || 'No messages yet'}
          </p>
          {viewMode === 'detailed' && (
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(chat.status)}`}>
                  {chat.status}
                </span>
                <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(chat.priority)}`}>
                  {chat.priority}
                </span>
              </div>
              {chat.lastMessageAt && (
                <span className="text-xs text-gray-500">
                  {new Date(chat.lastMessageAt).toLocaleDateString()}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 