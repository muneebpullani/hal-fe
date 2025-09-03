import React from 'react';

type SortOption = 'date' | 'priority' | 'status' | 'unread';
type ViewMode = 'compact' | 'detailed';

interface ChatSortAndViewProps {
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
}

export function ChatSortAndView({
  sortBy,
  setSortBy,
  viewMode,
  setViewMode,
}: ChatSortAndViewProps) {
  return (
    <div className="flex items-center space-x-2">
      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value as SortOption)}
        className="px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-blue-500"
      >
        <option value="date">Sort by Date</option>
        <option value="priority">Sort by Priority</option>
        <option value="status">Sort by Status</option>
        <option value="unread">Sort by Unread</option>
      </select>
      <button
        onClick={() => setViewMode(viewMode === 'compact' ? 'detailed' : 'compact')}
        className="p-1 text-xs border border-gray-300 rounded hover:bg-gray-50"
        title={`Switch to ${viewMode === 'compact' ? 'detailed' : 'compact'} view`}
      >
        {viewMode === 'compact' ? '📋' : '📄'}
      </button>
    </div>
  );
} 