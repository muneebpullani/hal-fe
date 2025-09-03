import React from 'react';
import type { ChatStatus, ChatPlatform } from '../../types/chat';
import { PlatformLabel } from '../common/PlatformLabel';

interface ChatFilterPanelProps {
  showFilters: boolean;
  filters: any;
  handleStatusFilter: (status: ChatStatus) => void;
  handlePlatformFilter: (platform: ChatPlatform) => void;
  getStatusColor: (status: ChatStatus) => string;
  getPlatformIcon: (platform: ChatPlatform) => string;
}

export function ChatFilterPanel({
  showFilters,
  filters,
  handleStatusFilter,
  handlePlatformFilter,
  getStatusColor,
  getPlatformIcon,
}: ChatFilterPanelProps) {
  if (!showFilters) return null;
  return (
    <div className="p-4 rounded-2xl bg-gray-50 mb-2">
      {/* Status Filters */}
      <div className="mb-3">
        <h4 className="text-sm font-medium text-gray-700 mb-2">Status</h4>
        <div className="flex flex-wrap gap-2">
          {(['active', 'pending', 'resolved', 'closed'] as ChatStatus[]).map((status) => (
            <button
              key={status}
              onClick={() => handleStatusFilter(status)}
              className={`px-2 py-1 text-xs rounded-full ${
                filters.status?.includes(status)
                  ? getStatusColor(status)
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>
      {/* Platform Filters */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-2">Platform</h4>
        <div className="flex flex-wrap gap-2">
          {(['whatsapp', 'instagram', 'facebook', 'telegram', 'web', 'email'] as ChatPlatform[]).map((platform) => (
            <button
              key={platform}
              onClick={() => handlePlatformFilter(platform)}
              className={`px-2 py-1 text-xs rounded-full ${
                filters.platform?.includes(platform)
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              <PlatformLabel platform={platform} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
} 