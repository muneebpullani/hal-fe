import React from 'react';

interface ChatBulkActionsBarProps {
  selectedCount: number;
  onAssignToMe: () => void;
  onClose: () => void;
  onCancel: () => void;
}

export function ChatBulkActionsBar({
  selectedCount,
  onAssignToMe,
  onClose,
  onCancel,
}: ChatBulkActionsBarProps) {
  return (
    <div className="p-3 border-b border-gray-200 bg-yellow-50">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-700">
          {selectedCount} chat{selectedCount !== 1 ? 's' : ''} selected
        </span>
        <div className="flex items-center space-x-2">
          <button
            onClick={onAssignToMe}
            className="px-2 py-1 text-xs bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Assign to Me
          </button>
          <button
            onClick={onClose}
            className="px-2 py-1 text-xs bg-gray-600 text-white rounded hover:bg-gray-700"
          >
            Close
          </button>
          <button
            onClick={onCancel}
            className="px-2 py-1 text-xs bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
} 