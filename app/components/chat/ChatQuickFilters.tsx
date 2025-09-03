import React from 'react';

interface ChatQuickFiltersProps {
  handleQuickFilter: (filterType: string) => void;
}

export function ChatQuickFilters({ handleQuickFilter }: ChatQuickFiltersProps) {
  return (
    <div className="flex gap-1 overflow-x-auto whitespace-nowrap py-1 mb-2">
      <button
        onClick={() => handleQuickFilter('my-chats')}
        className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded hover:bg-blue-200"
      >
        My Chats
      </button>
      <button
        onClick={() => handleQuickFilter('unassigned')}
        className="px-2 py-1 text-xs bg-orange-100 text-orange-800 rounded hover:bg-orange-200"
      >
        Unassigned
      </button>
      <button
        onClick={() => handleQuickFilter('unread')}
        className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded hover:bg-red-200"
      >
        Unread
      </button>
      <button
        onClick={() => handleQuickFilter('high-priority')}
        className="px-2 py-1 text-xs bg-purple-100 text-purple-800 rounded hover:bg-purple-200"
      >
        High Priority
      </button>
      <button
        onClick={() => handleQuickFilter('clear')}
        className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200"
      >
        Clear
      </button>
    </div>
  );
} 