import React from 'react';
import { CheckCircle, Loader2, AlertCircle, Wifi, WifiOff } from 'lucide-react';

interface SyncStatusProps {
  status: 'synced' | 'syncing' | 'error';
  message: string;
  hasPendingChanges: boolean;
  lastSyncedVersion: number;
}

export function SyncStatus({ status, message, hasPendingChanges, lastSyncedVersion }: SyncStatusProps) {
  const getStatusIcon = () => {
    switch (status) {
      case 'synced':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'syncing':
        return <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <WifiOff className="h-4 w-4 text-gray-400" />;
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'synced':
        return 'text-green-600';
      case 'syncing':
        return 'text-blue-600';
      case 'error':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="flex items-center space-x-2 text-sm">
      {getStatusIcon()}
      <span className={getStatusColor()}>
        {message}
      </span>
      {hasPendingChanges && (
        <span className="text-orange-600">
          • Unsaved changes
        </span>
      )}
      <span className="text-gray-500">
        v{lastSyncedVersion}
      </span>
    </div>
  );
}

// Real-time collaboration indicator
export function CollaborationIndicator({ 
  activeUsers = 0, 
  isOnline = true 
}: { 
  activeUsers?: number; 
  isOnline?: boolean; 
}) {
  return (
    <div className="flex items-center space-x-2 text-sm text-gray-600">
      {isOnline ? (
        <Wifi className="h-4 w-4 text-green-600" />
      ) : (
        <WifiOff className="h-4 w-4 text-red-600" />
      )}
      <span>
        {activeUsers > 0 ? `${activeUsers} user${activeUsers > 1 ? 's' : ''} editing` : 'You are editing'}
      </span>
    </div>
  );
}
