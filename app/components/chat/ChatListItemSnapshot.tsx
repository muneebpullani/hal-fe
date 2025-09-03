import React from 'react';
import { Avatar } from '../common/Avatar';
import { PlatformLabel } from '../common/PlatformLabel';
import type { ChatSnapshot } from '../../types/chat';

interface ChatListItemSnapshotProps {
  chat: ChatSnapshot;
  selected: boolean;
  bulkMode: boolean;
  checked: boolean;
  onSelect: (chat: ChatSnapshot, event: React.MouseEvent) => void;
  getStatusColor: (status: string) => string;
  getPriorityColor: (priority: string) => string;
  getPlatformIcon: (platform: string) => string;
  viewMode: 'compact' | 'detailed';
}

export function ChatListItemSnapshot({
  chat,
  selected,
  bulkMode,
  checked,
  onSelect,
  getStatusColor,
  getPriorityColor,
  getPlatformIcon,
  viewMode,
}: ChatListItemSnapshotProps) {
  const avatarName =
    (chat.contact_snapshot.name && chat.contact_snapshot.name.trim()) ||
    (chat.contact_id && String(chat.contact_id).trim()) ||
    'User';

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
          <Avatar name={avatarName} src={chat.contact_snapshot.avatar_url} size={40} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-900 truncate">
              {chat.contact_snapshot.name || chat.contact_id}
            </h3>
            <div className="flex items-center space-x-2">
              <span className="text-xs text-gray-500">
                <PlatformLabel platform={chat.platform} />
              </span>
              {chat.unread_count > 0 && (
                <span className="bg-primary text-white text-xs rounded-full px-1 py-0.5 min-w-[20px] text-center">
                  {chat.unread_count}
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
            {chat.last_message?.content || 'No messages yet'}
          </p>
          {viewMode === 'detailed' && (
            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center space-x-2">
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(chat.status)}`}>
                  {chat.status}
                </span>
                {chat.custom_columns && Object.entries(chat.custom_columns).map(([key, col]) => (
                  <span
                    key={key}
                    className={`badge badge-${col.category || 'neutral'}`}
                  >
                    {col.value}
                  </span>
                ))}
                {chat.tags && chat.tags.map(tag => (
                  <span key={tag} className="px-2 py-1 text-xs rounded-full bg-gray-100 text-gray-600">
                    {tag}
                  </span>
                ))}
              </div>
              {chat.last_message?.timestamp && (
                <span className="text-xs text-gray-500">
                  {new Date(chat.last_message.timestamp * 1000).toLocaleDateString()}
                </span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
} 