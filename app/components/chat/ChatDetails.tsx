import { useState, useEffect } from 'react';
import { useUpdateChat, useAssignChat } from '../../hooks/chat/useChats';
import { useTenant } from '../../contexts/tenant/TenantProvider';
import { LoadingSpinner } from '../LoadingSpinner';
import type { Chat, ChatStatus, ChatPriority } from '../../types/chat';
import type { ChatSnapshot } from '../../types/chat';
import { PlatformLabel } from '../common/PlatformLabel';

interface ChatDetailsProps {
  chat: Chat | ChatSnapshot | null;
  onClose: () => void;
}

export function ChatDetails({ chat, onClose }: ChatDetailsProps) {
  const { currentTenant } = useTenant();
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<{
    status: ChatStatus;
    priority: ChatPriority;
    tags: string;
  }>({
    status: 'active',
    priority: 'medium',
    tags: '',
  });

  const updateChatMutation = useUpdateChat(currentTenant?.id || '');
  const assignChatMutation = useAssignChat(currentTenant?.id || '');

  // Type guard
  function isChatSnapshot(chat: Chat | ChatSnapshot | null): chat is ChatSnapshot {
    return !!chat && 'chat_id' in chat;
  }

  // Initialize edit data when chat changes
  useEffect(() => {
    if (!chat || isChatSnapshot(chat)) return;
    setEditData({
      status: chat.status,
      priority: chat.priority,
      tags: chat.tags.join(', '),
    });
  }, [chat]);

  const handleSave = async () => {
    if (!chat) return;

    try {
      await updateChatMutation.mutateAsync({
        chatId: chat.id,
        data: {
          status: editData.status,
          priority: editData.priority,
          tags: editData.tags.split(',').map(tag => tag.trim()).filter(Boolean),
        }
      });
      setIsEditing(false);
    } catch (error) {
      console.error('Failed to update chat:', error);
    }
  };

  const handleAssignToMe = async () => {
    if (!chat) return;

    try {
      await assignChatMutation.mutateAsync({
        chatId: chat.id,
        data: { agentId: 'current-user' } // This would be the current user's ID
      });
    } catch (error) {
      console.error('Failed to assign chat:', error);
    }
  };

  const getStatusColor = (status: ChatStatus) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'resolved': return 'bg-blue-100 text-blue-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      case 'archived': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: ChatPriority) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  if (!chat) {
    return null;
  }

  // --- Minimal details for ChatSnapshot ---
  if (isChatSnapshot(chat)) {
    return (
      <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Chat Details</h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Contact Information</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <img
                  src={chat.contact_snapshot.avatar_url || 'https://via.placeholder.com/40'}
                  alt={chat.contact_snapshot.name || chat.contact_id}
                  className="w-10 h-10 rounded-full"
                />
                <div>
                  <p className="text-sm font-medium text-gray-900">{chat.contact_snapshot.name || chat.contact_id}</p>
                  <p className="text-xs text-gray-500">ID: {chat.contact_id}</p>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <span>{chat.platform}</span>
              </div>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Chat Status</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">{chat.status}</span>
                <span className="px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-800">{chat.handled_by}</span>
              </div>
              <div className="flex items-center space-x-2">
                <span>Unread: {chat.unread_count}</span>
                <span>Archived: {chat.is_archived ? 'Yes' : 'No'}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-medium text-gray-900">Chat Details</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {/* Customer Info */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Customer Information</h4>
          <div className="space-y-3">
            <div className="flex items-center space-x-3">
              <img
                src={chat.customerAvatar || 'https://via.placeholder.com/40'}
                alt={chat.customerName}
                className="w-10 h-10 rounded-full"
              />
              <div>
                <p className="text-sm font-medium text-gray-900">{chat.customerName}</p>
                <p className="text-xs text-gray-500">ID: {chat.customerId}</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <PlatformLabel platform={chat.platform} />
            </div>
          </div>
        </div>

        {/* Chat Status */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Chat Status</h4>
          {isEditing ? (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={editData.status}
                  onChange={(e) => setEditData(prev => ({ ...prev, status: e.target.value as ChatStatus }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="active">Active</option>
                  <option value="pending">Pending</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                  <option value="archived">Archived</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Priority
                </label>
                <select
                  value={editData.priority}
                  onChange={(e) => setEditData(prev => ({ ...prev, priority: e.target.value as ChatPriority }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">
                  Tags
                </label>
                <input
                  type="text"
                  value={editData.tags}
                  onChange={(e) => setEditData(prev => ({ ...prev, tags: e.target.value }))}
                  placeholder="Enter tags separated by commas"
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={handleSave}
                  disabled={updateChatMutation.isPending}
                  className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {updateChatMutation.isPending ? <LoadingSpinner size="sm" /> : 'Save'}
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Status</span>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(chat.status)}`}>
                  {chat.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Priority</span>
                <span className={`px-2 py-1 text-xs rounded-full ${getPriorityColor(chat.priority)}`}>
                  {chat.priority}
                </span>
              </div>
              {chat.tags.length > 0 && (
                <div>
                  <span className="text-sm text-gray-600">Tags</span>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {chat.tags.map((tag, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <button
                onClick={() => setIsEditing(true)}
                className="w-full px-3 py-2 border border-gray-300 text-gray-700 text-sm rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                Edit Details
              </button>
            </div>
          )}
        </div>

        {/* Assignment */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Assignment</h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Assigned to</span>
              <span className="text-sm text-gray-900">
                {chat.assignedTo ? 'Agent' : 'Unassigned'}
              </span>
            </div>
            {!chat.assignedTo && (
              <button
                onClick={handleAssignToMe}
                disabled={assignChatMutation.isPending}
                className="w-full px-3 py-2 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
              >
                {assignChatMutation.isPending ? <LoadingSpinner size="sm" /> : 'Assign to Me'}
              </button>
            )}
          </div>
        </div>

        {/* Metadata */}
        {Object.keys(chat.metadata).length > 0 && (
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Additional Information</h4>
            <div className="space-y-2">
              {Object.entries(chat.metadata).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-sm text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
                  <span className="text-sm text-gray-900">{String(value)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Timestamps */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Timestamps</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Created</span>
              <span className="text-gray-900">
                {new Date(chat.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Last updated</span>
              <span className="text-gray-900">
                {new Date(chat.updatedAt).toLocaleDateString()}
              </span>
            </div>
            {chat.lastMessageAt && (
              <div className="flex justify-between">
                <span className="text-gray-600">Last message</span>
                <span className="text-gray-900">
                  {new Date(chat.lastMessageAt).toLocaleDateString()}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 